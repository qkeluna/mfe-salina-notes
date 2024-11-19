/* eslint-disable no-underscore-dangle */
/* eslint-disable import/no-cycle */
/* eslint-disable react/no-array-index-key */
import { ONBOARDING } from '@/lib/lang/onboardingLang';

import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import { Rocket, AvatarPlaceholder } from '@/assets/icons';

import { cn } from '@/lib/utils';
import Heading from '../Typography/Heading';
import AgentCardSkeleton from '../Skeletons/AgentCardSkeleton';

const Page4 = () => {
  const { onBoardingValues, setOnboardingValues } = useOnboardingStore();

  const handleSelectAgents = (id: string) => {
    const selectedAgents = onBoardingValues.agents;

    if (!selectedAgents?.includes(id)) {
      setOnboardingValues({ agents: [...selectedAgents!, id] });
      return;
    }

    setOnboardingValues({
      agents: selectedAgents?.filter((agent) => agent !== id),
    });
  };

  return (
    <div>
      <Heading className="font-bold" level={3}>
        {ONBOARDING.FourthPage.Heading}
      </Heading>
      <p className="mt-3">{ONBOARDING.FourthPage.SubHeading}</p>

      <div className="grid gap-3 mt-10">
        <p className="font-semibold">{ONBOARDING.FourthPage.BodyText}</p>
      </div>
    </div>
  );
};

export default Page4;
