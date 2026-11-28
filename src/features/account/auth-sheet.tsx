import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';

import { Button } from '@/components/ui';
import { color, font, radius, space } from '@/theme/tokens';
import { Sheet } from './sheet';
import { isValidEmail, useSession } from './session';

export type AuthMode = 'login' | 'register';

function Field({ label, error, ...p }: TextInputProps & { label: string; error?: string }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: space.xs }}>
      <Text style={[font.label, { color: color.ink2, fontSize: 11 }]}>{label}</Text>
      <TextInput
        placeholderTextColor={color.ink3}
        {...p}
        onFocus={(e) => { setFocus(true); p.onFocus?.(e); }}
        onBlur={(e) => { setFocus(false); p.onBlur?.(e); }}
        style={[font.body, { height: 50, borderRadius: radius.md, paddingHorizontal: space.lg, backgroundColor: color.surface2, color: color.ink, borderWidth: 1, borderColor: error ? color.sale : focus ? color.ink : 'transparent' }]}
      />
      {!!error && <Text style={[font.small, { color: color.sale }]}>{error}</Text>}
    </View>
  );
}

export function AuthSheet({ visible, mode: initial, onClose }: { visible: boolean; mode: AuthMode; onClose: () => void }) {
  const { login, register } = useSession();
  const [mode, setMode] = useState<AuthMode>(initial);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [show, setShow] = useState(false);
  const [tried, setTried] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (visible) { setMode(initial); setTried(false); setPass(''); } }, [visible, initial]);

  const isReg = mode === 'register';
  const errors = {
    name: isReg && name.trim().length < 2 ? 'Ingresa tu nombre' : undefined,
    email: !isValidEmail(email) ? 'Ingresa un correo válido' : undefined,
    pass: pass.length < 6 ? 'Mínimo 6 caracteres' : undefined,
  };
  const ok = !errors.name && !errors.email && !errors.pass;

  const submit = async () => {
    setTried(true);
    if (!ok) return;
    setLoading(true);
    try {
      if (isReg) await register(name, email, pass); else await login(email, pass);
      onClose();
    } finally { setLoading(false); }
  };

  return (
    <Sheet visible={visible} onClose={onClose} title={isReg ? 'Crear cuenta' : 'Iniciar sesión'}>
      <Text style={[font.body, { color: color.ink2, marginTop: -space.sm }]}>
        {isReg ? 'Únete y acumula puntos con cada compra.' : 'Qué bueno verte de nuevo.'}
      </Text>
      {isReg && <Field label="Nombre" value={name} onChangeText={setName} placeholder="Tu nombre" autoComplete="name" error={tried ? errors.name : undefined} />}
      <Field label="Correo" value={email} onChangeText={setEmail} placeholder="tucorreo@ejemplo.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={tried ? errors.email : undefined} />
      <View>
        <Field label="Contraseña" value={pass} onChangeText={setPass} placeholder="••••••" secureTextEntry={!show} autoCapitalize="none" error={tried ? errors.pass : undefined} onSubmitEditing={submit} />
        <Pressable onPress={() => setShow((v) => !v)} hitSlop={10} style={{ position: 'absolute', right: space.lg, top: 33 }} accessibilityLabel={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
          <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={20} color={color.ink2} />
        </Pressable>
      </View>
      <Button title={isReg ? 'Crear cuenta' : 'Ingresar'} onPress={submit} loading={loading} size="lg" fullWidth />

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <View style={{ flex: 1, height: 1, backgroundColor: color.line }} />
        <Text style={[font.small, { color: color.ink3 }]}>o</Text>
        <View style={{ flex: 1, height: 1, backgroundColor: color.line }} />
      </View>

      <View style={{ height: 52, borderRadius: radius.pill, borderWidth: 1, borderColor: color.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, opacity: 0.55 }} accessibilityState={{ disabled: true }}>
        <Ionicons name="logo-google" size={18} color={color.ink} />
        <Text style={[font.body, { fontWeight: '600', color: color.ink }]}>Continuar con Google</Text>
        <View style={{ backgroundColor: color.surface2, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 2 }}>
          <Text style={[font.label, { fontSize: 9, color: color.ink2 }]}>pronto</Text>
        </View>
      </View>

      <Pressable onPress={() => { setMode(isReg ? 'login' : 'register'); setTried(false); }} style={{ alignItems: 'center', paddingVertical: space.sm }}>
        <Text style={[font.small, { color: color.ink2 }]}>
          {isReg ? '¿Ya tienes cuenta? ' : '¿Aún no tienes cuenta? '}
          <Text style={{ color: color.ink, fontWeight: '700' }}>{isReg ? 'Inicia sesión' : 'Regístrate'}</Text>
        </Text>
      </Pressable>
    </Sheet>
  );
}
