<?php

namespace App\Http\Resources;

use App\Models\Business;
use App\Services\RatingService;
use App\Support\Catalogue;
use App\Support\Loc;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The public venue. Expects services, masters.services and photos loaded.
 *
 * @mixin Business
 */
class SalonResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $kind = $this->kind ? Loc::fill($this->kind) : Catalogue::kind($this->categories ?? []);
        $tagline = $this->tagline
            ? Loc::fill($this->tagline)
            : array_map(fn ($k) => trim($k.($this->district ? ' · '.$this->district : '')), $kind);
        $coords = $this->latitude !== null && $this->longitude !== null
            ? ['latitude' => (float) $this->latitude, 'longitude' => (float) $this->longitude]
            : config('usta.default_coords');

        return [
            'id' => $this->id,
            'name' => $this->name,
            'kind' => $kind,
            'categories' => array_values($this->categories ?? []),
            'tagline' => $tagline,
            'about' => Loc::fill($this->about),
            'address' => $this->address,
            'district' => $this->district,
            'coords' => $coords,
            // No spot picked yet: the coords above are only the city centre, so the app keeps it off the map.
            'located' => $this->latitude !== null && $this->longitude !== null,
            'price_level' => $this->price_level ?: Catalogue::priceLevel($this->services->pluck('price')->all()),
            'tone' => $this->tone ?: Catalogue::tone($this->id),
            'rating' => RatingService::score($this->resource),
            'review_count' => (int) $this->base_review_count + (int) $this->review_count,
            'distribution' => RatingService::distribution($this->resource),
            'hours' => ['open' => $this->hours_open, 'close' => $this->hours_close],
            'closed_days' => array_values(array_map('intval', $this->closed_days ?? [])),
            // Per weekday, index 0 = Sunday: {open, close} or null when closed.
            'hours_week' => $this->resource->weekHours(),
            // app: book here. link: Sadə, "Book" opens booking_url (or WhatsApp/phone when unset).
            'booking' => $this->resource->takesBookings() ? 'app' : 'link',
            'booking_url' => $this->booking_url,
            'slug' => $this->slug,
            'page_url' => $this->resource->pageUrl(),
            // Pro: deposits for no-show protection and the waitlist.
            'deposits' => $this->resource->hasFeature('deposits'),
            'waitlist' => $this->resource->hasFeature('waitlist'),
            'phone' => $this->phone,
            'whatsapp' => $this->whatsapp,
            'logo_url' => $this->resource->logoUrl(),
            'women_only' => $this->audience === 'women',
            'audience' => $this->audience,
            'amenities' => array_map(fn ($a) => Loc::fill($a), $this->amenities ?? []),
            'photos' => $this->photos->map(fn ($p) => $p->url())->values()->all(),
            'services' => ServiceResource::collection($this->services)->resolve($request),
            'masters' => $this->mastersWithPhotos($request),
        ];
    }

    /** Fərdi is one person: a master without their own photo shows the salon's profile photo. */
    private function mastersWithPhotos(Request $request): array
    {
        $masters = MasterResource::collection($this->masters)->resolve($request);
        $logo = $this->resource->logoUrl();
        if (! $logo || $this->resource->planId() !== 'ferdi') {
            return $masters;
        }

        return array_map(fn (array $m) => array_merge($m, ['photo_url' => $m['photo_url'] ?: $logo]), $masters);
    }
}
