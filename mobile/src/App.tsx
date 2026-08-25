import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';

/**
 * Placeholder screen. The upload flow, project list and offline cache are
 * implemented in the mobile stage of the roadmap (stage 5).
 */
export default function App(): React.JSX.Element {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Дизайн-планировщик интерьера</Text>
        <Text style={styles.subtitle}>
          Приложение в разработке. Скоро здесь появится загрузка фото комнаты.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#ffffff' },
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  title: { fontSize: 24, fontWeight: '600', color: '#14181f', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#5b6674' },
});
