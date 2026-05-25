import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';

export default function FavoritesScreen({ navigation }) {
  const [favs, setFavs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFavs = async () => {
    const snap = await getDocs(collection(db, 'users', auth.currentUser.uid, 'favorites'));
    setFavs(snap.docs.map(d => d.data()));
    setLoading(false);
  };

  const removeFav = async (id) => {
    await deleteDoc(doc(db, 'users', auth.currentUser.uid, 'favorites', id));
    setFavs(prev => prev.filter(f => f.id !== id));
  };

  useEffect(() => { loadFavs(); }, []);

  if (loading) return <ActivityIndicator size="large" color="#FFD700" style={{ flex: 1, backgroundColor: '#1a0000' }} />;

  return (
    <View style={styles.container}>
      {favs.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTxt}>No tienes favoritos aún</Text>
          <Text style={{ fontSize: 40 }}>🪄</Text>
        </View>
      ) : (
        <FlatList
          data={favs}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              {item.image ? <Image source={{ uri: item.image }} style={styles.img} /> : <View style={[styles.img, styles.noImg]}><Text style={{ fontSize: 28 }}>🧙</Text></View>}
              <View style={styles.info}>
                <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.house}>{item.house || 'Sin casa'}</Text>
              </View>
              <TouchableOpacity style={styles.removeBtn} onPress={() => removeFav(item.id)}>
                <Text style={{ color: '#FFD700', fontWeight: 'bold' }}>✕</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a0000' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  emptyTxt: { color: '#ccc', fontSize: 18 },
  card: { flexDirection: 'row', backgroundColor: '#2d0000', margin: 8, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#740001', alignItems: 'center' },
  img: { width: 70, height: 90, resizeMode: 'cover' },
  noImg: { backgroundColor: '#3d0000', justifyContent: 'center', alignItems: 'center' },
  info: { flex: 1, padding: 12 },
  name: { color: '#FFD700', fontWeight: 'bold', fontSize: 15 },
  house: { color: '#ccc', fontSize: 13, marginTop: 4 },
  removeBtn: { padding: 16 },
});