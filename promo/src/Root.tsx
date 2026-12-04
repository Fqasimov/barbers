import React from "react";
import { Composition, Folder } from "remotion";
import { Showcase, SHOWCASE_FRAMES } from "./ad/Showcase";
import { Explainer, EXPLAINER_FRAMES } from "./ad/Explainer";
import { ExplainerWide, EXPLAINER_WIDE_FRAMES } from "./ad/ExplainerWide";
import { ExplainerShort, EXPLAINER_SHORT_FRAMES } from "./ad/ExplainerShort";
import { ReelSketch, REEL_SKETCH_FRAMES } from "./ad/ReelSketch";

import { FixedAd, FixedBarber, FixedFull, FIXED_AD_FRAMES, FIXED_BARBER_FRAMES, FIXED_FULL_FRAMES } from "./ad/Fixed";
import { SalonAd, SALON_AD_FRAMES } from "./ad/SalonAd";
import { SignupPhone, SIGNUP_PHONE_FRAMES } from "./ad/SignupPhone";
import { TrialPhone, TRIAL_PHONE_FRAMES } from "./ad/TrialPhone";
import { TrialShort, TRIAL_SHORT_FRAMES } from "./ad/TrialShort";
import { TrialShortVertical, TRIAL_SHORT_VERTICAL_FRAMES } from "./ad/TrialShortVertical";
import { TrialShortWide, TRIAL_SHORT_WIDE_FRAMES } from "./ad/TrialShortWide";
import { Opener, Outro, Promo, PROMO_FRAMES } from "./Promo";
import "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="ReelSketch" component={ReelSketch} durationInFrames={REEL_SKETCH_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Explainer" component={Explainer} durationInFrames={EXPLAINER_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ExplainerShort" component={ExplainerShort} durationInFrames={EXPLAINER_SHORT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ExplainerWide" component={ExplainerWide} durationInFrames={EXPLAINER_WIDE_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="Showcase" component={Showcase} durationInFrames={SHOWCASE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="Promo" component={Promo} durationInFrames={PROMO_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="SalonAd" component={SalonAd} durationInFrames={SALON_AD_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="SignupPhone" component={SignupPhone} durationInFrames={SIGNUP_PHONE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="TrialPhone" component={TrialPhone} durationInFrames={TRIAL_PHONE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="TrialShort" component={TrialShort} durationInFrames={TRIAL_SHORT_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="TrialShortWide" component={TrialShortWide} durationInFrames={TRIAL_SHORT_WIDE_FRAMES} fps={30} width={1920} height={1080} />
      <Composition id="FixedAd" component={FixedAd} durationInFrames={FIXED_AD_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="FixedFull" component={FixedFull} durationInFrames={FIXED_FULL_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="FixedBarber" component={FixedBarber} durationInFrames={FIXED_BARBER_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="TrialShortVertical" component={TrialShortVertical} durationInFrames={TRIAL_SHORT_VERTICAL_FRAMES} fps={30} width={1080} height={1920} />
      <Folder name="Scenes">
        <Composition id="Opener" component={Opener} durationInFrames={96} fps={30} width={1080} height={1920} />
        <Composition id="Outro" component={Outro} durationInFrames={120} fps={30} width={1080} height={1920} />
      </Folder>
    </>
  );
};
