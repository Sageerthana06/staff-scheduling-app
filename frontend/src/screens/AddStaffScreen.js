import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Keyboard,
  Image
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { User, Briefcase, Phone, Mail, Building, ArrowRight, X, Lock } from 'lucide-react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../theme/theme';
import { useStaff } from '../context/StaffContext';

const InputField = ({ label, value, field, formData, setFormData, icon: Icon, placeholder, keyboardType = 'default', error, nextRef, innerRef, returnKeyType = 'next', autoFocus = false }) => (
  <View style={styles.inputGroup}>
    <Text style={styles.label}>{label}</Text>
    <TouchableOpacity
      activeOpacity={1}
      onPress={() => innerRef?.current?.focus()}
      style={[styles.inputWrapper, error && styles.inputError]}
    >
      <Icon size={20} color={error ? COLORS.danger : COLORS.primary} style={styles.inputIcon} />
      <TextInput
        ref={innerRef}
        style={[
          styles.input,
          Platform.OS === 'web' && { outlineStyle: 'none' }
        ]}
        value={value}
        onChangeText={(text) => {
          if (field === 'phone') {
            const numericValue = text.replace(/[^0-9]/g, '');
            setFormData({ ...formData, [field]: numericValue });
          } else {
            setFormData({ ...formData, [field]: text });
          }
        }}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textExtraLight}
        keyboardType={keyboardType}
        returnKeyType={returnKeyType}
        onSubmitEditing={() => nextRef ? nextRef.current.focus() : Keyboard.dismiss()}
        blurOnSubmit={!nextRef}
        autoFocus={autoFocus}
        autoCapitalize="none"
        secureTextEntry={field === 'password'}
        autoComplete="off"
        autoCorrect={false}
        textContentType="none"
        importantForAutofill="no"
      />
    </TouchableOpacity>
    {error && <Text style={styles.errorText}>{error}</Text>}
  </View>
);

export default function AddStaffScreen({ navigation, route }) {
  const { addStaff, editStaff } = useStaff();
  const editingStaff = route.params?.editStaff;

  const [formData, setFormData] = useState({
    name: editingStaff ? editingStaff.name : '',
    role: editingStaff ? editingStaff.role : '',
    phone: editingStaff ? editingStaff.phone : '',
    email: editingStaff ? editingStaff.email : '',
    password: editingStaff ? editingStaff.password : '',
    avatar: editingStaff?.avatar && !editingStaff.avatar.includes('pravatar') ? editingStaff.avatar : null
  });
  const [errors, setErrors] = useState({});

  const nameRef = useRef();
  const roleRef = useRef();
  const phoneRef = useRef();
  const emailRef = useRef();
  const passwordRef = useRef();

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setFormData({ ...formData, avatar: result.assets[0].uri });
    }
  };

  const validate = () => {
    let newErrors = {};
    if (!formData.name) newErrors.name = 'Full Name is required';
    if (!formData.role) newErrors.role = 'Position is required';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.password) newErrors.password = 'Password is required';

    const phoneRegex = /^\+?[0-9]{10,14}$/;
    if (formData.phone && !phoneRegex.test(formData.phone)) {
      newErrors.phone = 'Min 10 digits required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
      if (editingStaff) {
        editStaff(editingStaff.id, formData);
        const msg = `${formData.name}'s details have been updated.`;
        if (Platform.OS === 'web') {
          alert(msg);
          navigation.goBack();
        } else {
          Alert.alert('Staff Updated', msg, [{ text: 'Great!', onPress: () => navigation.goBack() }]);
        }
      } else {
        addStaff(formData);
        const msg = `${formData.name} has been added to the database.`;
        if (Platform.OS === 'web') {
          alert(msg);
          navigation.goBack();
        } else {
          Alert.alert('Staff Added', msg, [{ text: 'Great!', onPress: () => navigation.goBack() }]);
        }
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
            <X size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{editingStaff ? 'Edit Staff' : 'New Staff'}</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.illustrationCard}>
            <TouchableOpacity style={styles.avatarCircle} onPress={pickImage}>
              {formData.avatar ? (
                <Image source={{ uri: formData.avatar }} style={{ width: 70, height: 70, borderRadius: 35 }} />
              ) : (
                <User size={40} color={COLORS.surface} />
              )}
              <View style={styles.editBadge}>
                <Text style={{ fontSize: 10 }}>📷</Text>
              </View>
            </TouchableOpacity>
            <Text style={styles.cardTitle}>{editingStaff ? 'Update Details' : 'Personnel Details'}</Text>
            <Text style={styles.cardSub}>
              {editingStaff ? 'Update the information for the staff member below.' : 'Enter the information for the new staff member below.'}
            </Text>
          </View>

          <View style={styles.form}>
            <InputField
              label="Full Name"
              value={formData.name}
              field="name"
              formData={formData}
              setFormData={setFormData}
              innerRef={nameRef}
              icon={User}
              placeholder="e.g. John Doe"
              error={errors.name}
              nextRef={roleRef}
              autoFocus={true}
            />
            <InputField
              label="Position / Role"
              value={formData.role}
              field="role"
              formData={formData}
              setFormData={setFormData}
              innerRef={roleRef}
              icon={Briefcase}
              placeholder="e.g. Senior Nurse"
              error={errors.role}
              nextRef={phoneRef}
            />

            <InputField
              label="Phone Number"
              value={formData.phone}
              field="phone"
              formData={formData}
              setFormData={setFormData}
              innerRef={phoneRef}
              icon={Phone}
              placeholder="98765 43210"
              keyboardType="phone-pad"
              error={errors.phone}
              nextRef={emailRef}
            />
            <InputField
              label="Email Address"
              value={formData.email}
              field="email"
              formData={formData}
              setFormData={setFormData}
              innerRef={emailRef}
              icon={Mail}
              placeholder="john@example.com"
              keyboardType="email-address"
              error={errors.email}
              nextRef={passwordRef}
            />
            <InputField
              label="Account Password"
              value={formData.password}
              field="password"
              formData={formData}
              setFormData={setFormData}
              innerRef={passwordRef}
              icon={Lock}
              placeholder="Assign a secure password"
              error={errors.password}
              returnKeyType="done"
            />
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>{editingStaff ? 'Save Changes' : 'Complete Registration'}</Text>
            <ArrowRight size={20} color={COLORS.surface} />
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.text,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  illustrationCard: {
    backgroundColor: COLORS.primary,
    padding: SPACING.xl,
    borderRadius: BORDER_RADIUS.xxl,
    alignItems: 'center',
    marginBottom: SPACING.xl,
    ...SHADOWS.md,
  },
  avatarCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    position: 'relative'
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 2,
    borderWidth: 1,
    borderColor: COLORS.primary
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.surface,
    marginBottom: 4,
  },
  cardSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  form: {
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  inputGroup: {
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1.5,
    borderColor: COLORS.divider,
    paddingHorizontal: SPACING.md,
    height: 56,
  },
  inputIcon: {
    marginRight: SPACING.sm,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '600',
    // Remove default browser outline on web
    ...Platform.select({
      web: {
        outlineStyle: 'none',
      },
    }),
  },
  inputError: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.danger + '05',
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 11,
    marginTop: 4,
    marginLeft: 8,
    fontWeight: '600',
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    height: 60,
    borderRadius: BORDER_RADIUS.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    ...SHADOWS.md,
  },
  saveBtnText: {
    color: COLORS.surface,
    fontSize: 18,
    fontWeight: '800',
  },
});
