import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// ─── Request Permission ───
export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!Device.isDevice) {
    console.log('Notifications require a physical device');
    return false;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Notification permission not granted');
    return false;
  }

  // Set notification channel for Android
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('budget-alerts', {
      name: 'Budget Alerts',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  return true;
};

// ─── Send Budget Alert ───
export const sendBudgetAlert = async (categoryName: string, spent: number, budget: number): Promise<void> => {
  const percentage = Math.round((spent / budget) * 100);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: '💰 Budget Alert!',
      body: `You've spent ${percentage}% of your ${categoryName} budget (₹${spent.toLocaleString('en-IN')} of ₹${budget.toLocaleString('en-IN')})`,
      data: { category: categoryName, spent, budget },
      sound: true,
    },
    trigger: null, // Send immediately
  });
};

// ─── Check Budgets and Send Alerts ───
export const checkBudgetAlerts = async (
  categories: Array<{ name: string; monthly_budget: number; id: string }>,
  categorySpend: Array<{ category: string; total: number }>,
): Promise<void> => {
  for (const cat of categories) {
    if (cat.monthly_budget <= 0) continue;

    const spend = categorySpend.find(s => s.category === cat.id);
    if (!spend) continue;

    const percentage = (spend.total / cat.monthly_budget) * 100;
    if (percentage >= 80) {
      await sendBudgetAlert(cat.name, spend.total, cat.monthly_budget);
    }
  }
};
