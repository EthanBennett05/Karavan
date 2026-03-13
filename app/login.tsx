import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    // Firebase auth goes here
    console.log('Logging in:', email);
  };
    // import { signInWithEmailAndPassword } from 'firebase/auth';
    // import { auth } from '../firebaseConfig';

    // const handleLogin = async () => {
    //   try {
    //     await signInWithEmailAndPassword(auth, email, password);
    //     // navigate to main map screen
    //   } catch (error) {
    //     console.error(error);
    //   }
    // };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.inner}
      >
        {/* Logo */}
        <View style={styles.logoBlock}>
          <View style={styles.logoMark}>
            <Text style={styles.logoIcon}>📍</Text>
          </View>
          <Text style={styles.appName}>Karavan</Text>
          <Text style={styles.tagline}>Travel together, stay connected.</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor="#444"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor="#444"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity style={styles.forgotWrap}>
            <Text style={styles.forgot}>Forgot password?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btnPrimary} onPress={handleLogin}>
            <Text style={styles.btnPrimaryText}>Sign in</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btnGhost}>
            <Text style={styles.btnGhostText}>Create an account</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0e0e14',
  },
  inner: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: 'center',
  },
  logoBlock: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoMark: {
    width: 64,
    height: 64,
    backgroundColor: '#E8803A',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  logoIcon: {
    fontSize: 28,
  },
  appName: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -1,
    marginBottom: 6,
  },
  tagline: {
    color: '#555',
    fontSize: 14,
  },
  form: {
    gap: 8,
  },
  label: {
    color: '#E8803A',
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 4,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#1a1a24',
    borderWidth: 1,
    borderColor: '#2a2a38',
    borderRadius: 14,
    padding: 14,
    color: '#fff',
    fontSize: 15,
  },
  forgotWrap: {
    alignSelf: 'flex-end',
    marginTop: 8,
    marginBottom: 24,
  },
  forgot: {
    color: '#555',
    fontSize: 13,
  },
  btnPrimary: {
    backgroundColor: '#E8803A',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginBottom: 10,
  },
  btnPrimaryText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  btnGhost: {
    backgroundColor: '#1e1e28',
    borderWidth: 1,
    borderColor: '#2a2a38',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  btnGhostText: {
    color: '#aaa',
    fontSize: 15,
  },
});