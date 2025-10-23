'use client';

import { ATMScene } from '@/shared/components/ATM3D/ATMScene';
import { PINEntryScreen } from '@/shared/components/ATM3D/Screens/PINEntryScreen';
import { DashboardScreen } from '@/shared/components/ATM3D/Screens/DashboardScreen';
import { WithdrawScreen } from '@/shared/components/ATM3D/Screens/WithdrawScreen';
import { DepositScreen } from '@/shared/components/ATM3D/Screens/DepositScreen';
import { BalanceScreen } from '@/shared/components/ATM3D/Screens/BalanceScreen';
import { LoadingSpinner } from '@/shared/components/UI/LoadingSpinner';
import { useATM } from '@/shared/context/ATMContext';

export const ATMApp: React.FC = () => {
  const {
    currentScreen,
    user,
    balance,
    error,
    isLoading,
    navigateToScreen,
    handleLogin,
    handleWithdraw,
    handleDeposit,
    handleCheckBalance,
    handleExit,
  } = useATM();

  const renderScreen = () => {
    if (isLoading) {
      return <LoadingSpinner />;
    }

    switch (currentScreen) {
      case 'pin':
        return <PINEntryScreen onPINSubmit={handleLogin} error={error} />;

      case 'dashboard':
        return (
          <DashboardScreen
            userName={user?.name || 'User'}
            onWithdraw={() => navigateToScreen('withdraw')}
            onBalance={handleCheckBalance}
            onDeposit={() => navigateToScreen('deposit')}
            onReEnterPIN={() => navigateToScreen('pin')}
            onExit={handleExit}
          />
        );

      case 'withdraw':
        return (
          <WithdrawScreen
            onWithdraw={handleWithdraw}
            onCancel={() => navigateToScreen('dashboard')}
            error={error}
          />
        );

      case 'deposit':
        return (
          <DepositScreen
            onDeposit={handleDeposit}
            onCancel={() => navigateToScreen('dashboard')}
            error={error}
          />
        );

      case 'balance':
        return (
          <BalanceScreen
            balance={balance}
            cardType={user?.cardType || 'unknown'}
            onBack={() => navigateToScreen('dashboard')}
          />
        );

      default:
        return null;
    }
  };

  return (
    <ATMScene
      highlightedCard={user?.cardType || null}
      screenContent={renderScreen()}
    />
  );
};
