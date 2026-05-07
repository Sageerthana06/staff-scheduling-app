import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput,
  TouchableOpacity, SafeAreaView, KeyboardAvoidingView,
  Platform, Alert, Dimensions
} from 'react-native';
import { useStaff } from '../context/StaffContext';

const { width } = Dimensions.get('window');

export default function LoginScreen({ navigation }) {
  const { login, staffList, addStaff } = useStaff();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const safeAlert = (title, message) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleAuth = () => {
    if (isLogin) {
      if (!email || !password) {
        safeAlert('Error', 'Please enter email and password');
        return;
      }

      // Check Admin Login
      if (email === 'admin@.com' && password === 'admin123') {
        login({ id: 'admin', role: 'Admin', name: 'System Admin', email });
        navigation.replace('Main');
        return;
      }

      // Check Business Senior Login
      if (email === 'senior@staff.com' && password === 'senior123') {
        login({ id: 'senior', role: 'Senior', name: 'Business Senior', email });
        navigation.replace('Main');
        return;
      }

      // Check Staff Login
      const staffMember = staffList.find(s => s.email.toLowerCase() === email.trim().toLowerCase());
      if (staffMember) {
        const assignedPassword = staffMember.password || 'staff123';

        if (password === assignedPassword) {
          login({ id: staffMember.id, role: 'Staff', name: staffMember.name, email });
          navigation.replace('Main');
          return;
        }
      }

      safeAlert('Failed', 'Invalid email or password');
    } else {
      // Registration Logic
      if (!name || !email || !password) {
        safeAlert('Error', 'Please fill all fields');
        return;
      }

      // Check if email already exists
      if (staffList.find(s => s.email.toLowerCase() === email.trim().toLowerCase())) {
        safeAlert('Error', 'An account with this email already exists');
        return;
      }

      addStaff({
        name,
        email: email.trim(),
        password,
        role: 'Staff',
      });

      safeAlert('Success', 'Account created! You can now log in.');
      setIsLogin(true);
      // Clear password field to force them to type it again for safety
      setPassword('');
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      {/* Background Shapes */}
      <View style={styles.bgLeft} />
      <View style={styles.bgRight} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.inner}
      >
        <View style={styles.container}>
          {/* Left Side */}
          {width > 768 && (
            <View style={styles.left}>
              <View style={styles.circle}>
                <View style={[styles.line, styles.line1]} />
                <View style={[styles.line, styles.line2]} />
                <View style={[styles.line, styles.line3]} />
              </View>
            </View>
          )}

          {/* Right Side */}
          <View style={styles.right}>
            <Text style={styles.heading}>{isLogin ? 'Login' : 'Sign Up'}</Text>

            {!isLogin && (
              <View style={styles.inputBox}>
                <TextInput
                  style={styles.input}
                  placeholder="Full Name"
                  placeholderTextColor="#999"
                  value={name}
                  onChangeText={setName}
                />
              </View>
            )}

            <View style={styles.inputBox}>
              <TextInput
                style={styles.input}
                placeholder="Email (e.g. admin@.com)"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="off"
                autoCorrect={false}
                textContentType="none"
                importantForAutofill="no"
                autoFocus
              />
            </View>

            <View style={styles.inputBox}>
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#999"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="off"
                autoCorrect={false}
                textContentType="none"
                importantForAutofill="no"
              />
            </View>

            {isLogin && (
              <View style={styles.forgot}>
                <Text style={styles.forgotText}>Forgot password?</Text>
              </View>
            )}

            <TouchableOpacity style={styles.btn} onPress={handleAuth}>
              <Text style={styles.btnText}>{isLogin ? 'Sign In' : 'Sign Up'}</Text>
            </TouchableOpacity>

            <View style={styles.bottomTextContainer}>
              <Text style={styles.bottomText}>
                {isLogin ? "Don't have an account? " : "Already have an account? "}
              </Text>
              <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
                <Text style={styles.bottomLink}>
                  {isLogin ? 'Sign Up' : 'Log in'}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.hint}>
              👑 Admin: admin@.com / admin123
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f2f2f2',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  bgLeft: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '45%',
    height: '85%',
    backgroundColor: '#4e54ff',
    borderTopRightRadius: 250,
    borderBottomRightRadius: 250,
  },
  bgRight: {
    position: 'absolute',
    right: -100,
    top: -100,
    width: 350,
    height: '120%',
    backgroundColor: '#c44dff',
    transform: [{ rotate: '20deg' }],
  },
  inner: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    zIndex: 10,
  },
  container: {
    width: width > 900 ? 900 : '100%',
    maxWidth: 900,
    height: 520,
    backgroundColor: 'white',
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 25,
    elevation: 10,
    borderRadius: 8,
    overflow: 'hidden',
  },
  left: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    backgroundColor: '#f9f9f9',
  },
  circle: {
    width: 320,
    height: 320,
    backgroundColor: '#c44dff',
    borderRadius: 160,
    position: 'relative',
    justifyContent: 'center',
  },
  line: {
    position: 'absolute',
    width: 180,
    height: 35,
    backgroundColor: 'white',
    borderRadius: 30,
    right: -70,
  },
  line1: {
    top: 70,
  },
  line2: {
    top: 145,
  },
  line3: {
    top: 220,
  },
  right: {
    flex: 1,
    paddingHorizontal: width > 768 ? 60 : 30,
    paddingVertical: 50,
    justifyContent: 'center',
  },
  heading: {
    color: '#6a4dff',
    marginBottom: 50,
    fontSize: 42,
    fontWeight: 'bold',
  },
  inputBox: {
    marginBottom: 30,
    position: 'relative',
  },
  input: {
    width: '100%',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    paddingVertical: 10,
    fontSize: 16,
    color: '#333',
    backgroundColor: 'transparent',
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : {}),
  },
  forgot: {
    alignItems: 'flex-end',
    marginTop: -15,
    marginBottom: 35,
  },
  forgotText: {
    color: '#999',
    fontSize: 14,
  },
  btn: {
    width: '100%',
    padding: 15,
    borderRadius: 30,
    backgroundColor: '#4e54ff',
    alignItems: 'center',
    shadowColor: '#6a4dff',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 8,
  },
  btnText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  bottomTextContainer: {
    marginTop: 25,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  bottomText: {
    color: '#999',
    fontSize: 15,
  },
  bottomLink: {
    color: '#6a4dff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  hint: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 40,
  },
});
