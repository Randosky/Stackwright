import { useEffect } from "react";

import { useAppDispatch, useAppSelector } from "../../store";
import { selectPlatformStatus } from "../../store/slices/welcomeSlice";
import { checkPlatform } from "../../store/slices/welcomeSlice/api/platformStatus";

import { WelcomeView } from "./Welcome.view";

/** Загружает состояние платформы для стартовой страницы. */
export const WelcomeContainer = () => {
  const dispatch = useAppDispatch();
  const platformStatus = useAppSelector(selectPlatformStatus);

  useEffect(() => {
    const request = dispatch(checkPlatform());

    return () => request.abort();
  }, [dispatch]);

  const handleRetry = () => {
    void dispatch(checkPlatform());
  };

  return (
    <WelcomeView
      platformStatus={platformStatus}
      onRetry={handleRetry}
    />
  );
};
