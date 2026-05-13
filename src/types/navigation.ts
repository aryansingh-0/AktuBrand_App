import { NavigatorScreenParams } from '@react-navigation/native';

export type ResultStackParamList = {
  CheckResult: undefined;
  Result: { rollNo: string; forceRefresh?: boolean };
};

export type MainTabParamList = {
  HomeTab: undefined;
  ResultTab: NavigatorScreenParams<ResultStackParamList>;
  CircularTab: undefined;
  PYQTab: undefined;
};

export type AuthStackParamList = {
  Login: { initialEmail?: string } | undefined;
  Signup: undefined;
  OTPVerify: { email: string };
  ForgotPassword: undefined;
  ResetPassword: { email: string; otp: string };
  Privacy: { fromSignup?: boolean } | undefined;
};

export type AuthenticatedStackParamList = {
  Plans: undefined;
  Main: NavigatorScreenParams<MainTabParamList>;
  PDFViewer: { title: string; url: string; localUri?: string; showAd?: boolean };
  Notifications: undefined;
  Profile: undefined;
  Privacy: { fromSignup?: boolean } | undefined;

  Support: undefined;
  ContactDev: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  App: NavigatorScreenParams<AuthenticatedStackParamList>;
};
