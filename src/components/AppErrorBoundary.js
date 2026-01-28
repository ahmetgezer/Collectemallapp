import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import i18n from '../i18n';
import { Env } from '../config/env';
import SentryService from '../services/sentry';
import logger from '../utils/logger';

const styles = {
  btn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  btnText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
};

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, info: null, showDetails: false };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    try {
      SentryService.captureException(error, {
        errorInfo,
        componentStack: errorInfo.componentStack,
      });
    } catch (e) {
      console.error('Failed to log error to Sentry:', e);
    }

    try {
      logger.error('UI ErrorBoundary caught error', {
        message: String(error?.message || error),
        stack: error?.stack,
      });
    } catch {}

    this.setState({ info: errorInfo });
  }

  render() {
    if (this.state.error) {
      return (
        <SafeAreaView
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 8 }}>
            {i18n.t('error.title')}
          </Text>
          <Text style={{ textAlign: 'center', opacity: 0.8, marginBottom: 16 }}>
            {String(this.state.error?.message || this.state.error)}
          </Text>
          <Pressable
            onPress={() => this.setState({ error: null, info: null, showDetails: false })}
            style={({ pressed }) => [
              styles.btn,
              { opacity: pressed ? 0.8 : 1, backgroundColor: '#2563eb' },
            ]}
          >
            <Text style={styles.btnText}>{i18n.t('common.retry')}</Text>
          </Pressable>

          {Env.ENVIRONMENT !== 'production' && (
            <>
              <View style={{ height: 12 }} />
              <Pressable
                onPress={() => this.setState((s) => ({ showDetails: !s.showDetails }))}
                style={({ pressed }) => [
                  styles.btn,
                  { opacity: pressed ? 0.8 : 1, backgroundColor: '#6b7280' },
                ]}
              >
                <Text style={styles.btnText}>
                  {this.state.showDetails
                    ? i18n.t('error.hideDetails')
                    : i18n.t('error.showDetails')}
                </Text>
              </Pressable>
              {this.state.showDetails && this.state.info && (
                <ScrollView style={{ maxHeight: 180, marginTop: 10, alignSelf: 'stretch' }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: '#111',
                      backgroundColor: '#f3f4f6',
                      padding: 10,
                      borderRadius: 8,
                    }}
                  >
                    {this.state.info?.componentStack || this.state.error?.stack || ''}
                  </Text>
                </ScrollView>
              )}
            </>
          )}
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}
