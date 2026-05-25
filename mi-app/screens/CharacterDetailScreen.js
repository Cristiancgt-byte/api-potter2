import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { doc, setDoc, deleteDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';

export default function CharacterDetailScreen({ route }) {
  const { character } = route.params;
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    checkFav();
  }, []);

  const checkFav = async () => {
    const ref = doc(db, 'users', auth.currentUser.uid, 'favorites', character.id);
    const snap = await getDoc(ref);
    setIsFav(snap.exists());
  };

  const toggleFav = async () => {
    const ref = doc(db, 'users', auth.currentUser.uid, 'favorites', character.id);
    if (isFav) {
      await deleteDoc(ref);
      setIsFav(false);
    } else {
      await setDoc(ref, character);
      setIsFav(true);
    }
  };

  const Row = ({ label, value }) => value ? (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  ) : null;

  return (
    <ScrollView style={styles.container}>
      {character.image ? (
        <Image source={{ uri: character.image }} style={styles.image} />
      ) : (
        <View style={styles.noImage}><Text style={{ fontSize: 60 }}>🧙</Text></View>
      )}

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.name}>{character.name}</Text>
          <TouchableOpacity onPress={toggleFav} style={styles.favBtn}>
            <Text style={{ fontSize: 28 }}>{isFav ? '⭐' : '☆'}</Text>
          </TouchableOpacity>
        </View>

        {character.house ? <Text style={styles.house}>🏰 Casa: {character.house}</Text> : null}

        <View style={styles.card}>
          <Row label="Especie" value={character.species} />
          <Row label="Sangre" value={character.blood_status} />
          <Row label="Género" value={character.gender} />
          <Row label="Nacimiento" value={character.born} />
          <Row label="Patronus" value={character.patronus} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a0000' },
  image: { width: '100%', height: 320, resizeMode: 'cover' },
  noImage: { height: 200, backgroundColor: '#2d0000', justifyContent: 'center', alignItems: 'center' },
  content: { padding: 20 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  name: { color: '#FFD700', fontSize: 24, fontWeight: 'bold', flex: 1 },
  house: { color: '#ccc', fontSize: 16, marginBottom: 16 },
  favBtn: { padding: 4 },
  card: { backgroundColor: '#2d0000', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#740001' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 0.5, borderBottomColor: '#740001' },
  label: { color: '#aaa', fontSize: 14, fontWeight: 'bold' },
  value: { color: '#fff', fontSize: 14, flex: 1, textAlign: 'right' },
});