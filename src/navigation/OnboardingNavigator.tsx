import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

// ─── Screens ──────────────────────────────────────────────────────────────────
import OnboardingEntry from '../features/onboarding/screens/OnboardingEntry';
import FinancialProfileSimple from '../features/onboarding/screens/financial-profile/FinancialProfileSimple';
import FinancialProfileDetailed from '../features/onboarding/screens/financial-profile/FinancialProfileDetailed';
import GoalTypeSelect from '../features/onboarding/screens/goals/GoalTypeSelect';
import GoalConfigEmergency from '../features/onboarding/screens/goals/GoalConfig_Emergency';
import GoalConfigShortTerm from '../features/onboarding/screens/goals/GoalConfig_ShortTerm';
import GoalConfigMediumTerm from '../features/onboarding/screens/goals/GoalConfig_MediumTerm';
import GoalConfigLongTerm from '../features/onboarding/screens/goals/GoalConfig_LongTerm';
import ProductSelection from '../features/onboarding/screens/products/ProductSelection';
import ProductConfigSavings from '../features/onboarding/screens/products/ProductConfig_Savings';
import ProductConfigDeposit from '../features/onboarding/screens/products/ProductConfig_Deposit';
import RiskProfileQuiz from '../features/onboarding/screens/products/RiskProfileQuiz';
import FundSuggestion from '../features/onboarding/screens/products/FundSuggestion';
import ProductConfigFund from '../features/onboarding/screens/products/ProductConfig_MutualFund';
import RecurringSetup from '../features/onboarding/screens/plan/RecurringSetup';
import PlanSummary from '../features/onboarding/screens/plan/PlanSummary';
import PlanConfirm from '../features/onboarding/screens/plan/PlanConfirm';
import ExploreHome from '../features/onboarding/screens/explore/ExploreHome';
import ExploreDetailSavings from '../features/onboarding/screens/explore/ExploreDetail_Savings';
import ExploreDetailDeposit from '../features/onboarding/screens/explore/ExploreDetail_Deposit';
import ExploreDetailFund from '../features/onboarding/screens/explore/ExploreDetail_Fund';
import ExploreSimulator from '../features/onboarding/screens/explore/ExploreSimulator';
import ExploreQuiz from '../features/onboarding/screens/explore/ExploreQuiz';
import GoalsHub from '../features/goals-hub/screens/GoalsHub';
import GoalDetail from '../features/goals-hub/screens/GoalDetail';

// ─── Param List ───────────────────────────────────────────────────────────────

export type OnboardingStackParamList = {
  OnboardingEntry: undefined;
  FinancialProfileSimple: { returnTo?: keyof OnboardingStackParamList };
  FinancialProfileDetailed: undefined;
  GoalTypeSelect: undefined;
  GoalConfig_Emergency: undefined;
  GoalConfig_ShortTerm: undefined;
  GoalConfig_MediumTerm: undefined;
  GoalConfig_LongTerm: undefined;
  ProductSelection: undefined;
  ProductConfig_Savings: undefined;
  ProductConfig_Deposit: undefined;
  RiskProfileQuiz: undefined;
  FundSuggestion: undefined;
  ProductConfig_MutualFund: undefined;
  RecurringSetup: undefined;
  PlanSummary: undefined;
  PlanConfirm: undefined;
  ExploreHome: undefined;
  ExploreDetail_Savings: undefined;
  ExploreDetail_Deposit: undefined;
  ExploreDetail_Fund: undefined;
  ExploreSimulator: undefined;
  ExploreQuiz: undefined;
  GoalsHub: undefined;
  GoalDetail: { goalId: string };
};

const Stack = createStackNavigator<OnboardingStackParamList>();

export default function OnboardingNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: '#FFFFFF' },
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="OnboardingEntry" component={OnboardingEntry} />
      <Stack.Screen name="FinancialProfileSimple" component={FinancialProfileSimple} />
      <Stack.Screen name="FinancialProfileDetailed" component={FinancialProfileDetailed} />
      <Stack.Screen name="GoalTypeSelect" component={GoalTypeSelect} />
      <Stack.Screen name="GoalConfig_Emergency" component={GoalConfigEmergency} />
      <Stack.Screen name="GoalConfig_ShortTerm" component={GoalConfigShortTerm} />
      <Stack.Screen name="GoalConfig_MediumTerm" component={GoalConfigMediumTerm} />
      <Stack.Screen name="GoalConfig_LongTerm" component={GoalConfigLongTerm} />
      <Stack.Screen name="ProductSelection" component={ProductSelection} />
      <Stack.Screen name="ProductConfig_Savings" component={ProductConfigSavings} />
      <Stack.Screen name="ProductConfig_Deposit" component={ProductConfigDeposit} />
      <Stack.Screen name="RiskProfileQuiz" component={RiskProfileQuiz} />
      <Stack.Screen name="FundSuggestion" component={FundSuggestion} />
      <Stack.Screen name="ProductConfig_MutualFund" component={ProductConfigFund} />
      <Stack.Screen name="RecurringSetup" component={RecurringSetup} />
      <Stack.Screen name="PlanSummary" component={PlanSummary} />
      <Stack.Screen name="PlanConfirm" component={PlanConfirm} />
      <Stack.Screen name="ExploreHome" component={ExploreHome} />
      <Stack.Screen name="ExploreDetail_Savings" component={ExploreDetailSavings} />
      <Stack.Screen name="ExploreDetail_Deposit" component={ExploreDetailDeposit} />
      <Stack.Screen name="ExploreDetail_Fund" component={ExploreDetailFund} />
      <Stack.Screen name="ExploreSimulator" component={ExploreSimulator} />
      <Stack.Screen name="ExploreQuiz" component={ExploreQuiz} />
      <Stack.Screen name="GoalsHub" component={GoalsHub} />
      <Stack.Screen name="GoalDetail" component={GoalDetail} />
    </Stack.Navigator>
  );
}
