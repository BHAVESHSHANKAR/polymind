import { useState, useEffect, useCallback } from 'react';
import { LensService, LensServiceResult } from '../services/lensService';

export interface UseLensReturn {
  isInstalled: boolean | null;
  isLoading: boolean;
  openLens: () => Promise<LensServiceResult>;
  checkInstallation: () => Promise<void>;
  installLens: () => Promise<LensServiceResult>;
}

export const useLens = (): UseLensReturn => {
  const [isInstalled, setIsInstalled] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const checkInstallation = useCallback(async () => {
    setIsLoading(true);
    try {
      const installed = await LensService.isGoogleLensInstalled();
      setIsInstalled(installed);
    } catch (error) {
      console.error('Error checking Lens installation:', error);
      setIsInstalled(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const openLens = useCallback(async (): Promise<LensServiceResult> => {
    setIsLoading(true);
    try {
      const result = await LensService.openGoogleLens();
      // Update installation status based on result
      if (result.isInstalled !== undefined) {
        setIsInstalled(result.isInstalled);
      }
      return result;
    } catch (error) {
      const errorResult: LensServiceResult = {
        success: false,
        message: `Error opening Lens: ${error}`
      };
      return errorResult;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const installLens = useCallback(async (): Promise<LensServiceResult> => {
    setIsLoading(true);
    try {
      const result = await LensService.openAppStoreForLens();
      return result;
    } catch (error) {
      const errorResult: LensServiceResult = {
        success: false,
        message: `Error opening app store: ${error}`
      };
      return errorResult;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkInstallation();
  }, [checkInstallation]);

  return {
    isInstalled,
    isLoading,
    openLens,
    checkInstallation,
    installLens
  };
};