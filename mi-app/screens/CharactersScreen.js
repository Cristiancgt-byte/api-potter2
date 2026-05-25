import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, TextInput, ActivityIndicator } from 'react-native';
import { signOut } from 'firebase/auth';
import { collection, getDocs, setDoc, doc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';

export default function CharactersScreen({ navigation }) {
  const [characters, setCharacters] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchCharacters = async (pageNum = 1) => {
    try {
      const res = await fetch(`https://api.potterdb.com/v1/characters?page[number]=${pageNum}&page[size]=20&filter[image_not_null]=true`);
      const json = await res.json();
      const items = json.data.map(c => ({
        id: c.id,
        name: c.attributes.name || 'Desconocido',
        house: c.attributes.house || 'Sin casa',
        image: c.attributes.image,
        born: c.attributes.born,
        patronus: c.attributes.patronus,
        species: c.attributes.species,
        blood_status: c.attributes.blood_status,
        gender: c.attributes.gender,
        slug: c.attributes.slug,
      }));

      // Guardar en Firestore (solo primera carga)
      if (pageNum === 1) {
        items.slice(0, 5).forEach(async (char) => {
          await setDoc(doc(db, 'characters', char.id), char);
        });
      }

      if (pageNum === 1) {
        setCharacters(items);
        setFiltered(items);
      } else {
        setCharacters(prev => [...prev, ...items]);
        setFiltered(prev => [...prev, ...items]);
      }

      if (!json.links?.next) setHasMore(false);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => { fetchCharacters(1); }, []);

  const handleSearch = (text) => {
    setSearch(text);
    if (!text) { setFiltered(characters); return; }
    setFiltered(characters.filter(c => c.name.toLowerCase().includes(text.toLowerCase())));
  };

  const loadMore = () => {
    if (!hasMore || loading) return;
    const next = page + 1;
    setPage(next);
    fetchCharacters(next);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('CharacterDetail', { character: item })}>
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.img} />
      ) : (
        <View style={[styles.img, styles.noImg]}><Text style={{ fontSize: 30 }}>🧙</Text></View>
      )}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.house}>{item.house || 'Sin casa'}</Text>
        {item.species ? <Text style={styles.detail}>🦄 {item.species}</Text> : null}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TextInput style={styles.search} placeholder="🔍 Buscar personaje..." placeholderTextColor="#aaa" value={search} onChangeText={handleSearch} />
        <TouchableOpacity onPress={() => navigation.navigate('Favorites')} style={styles.favBtn}>
          <Text style={{ fontSize: 22 }}>⭐</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => signOut(auth)} style={styles.logoutBtn}>
          <Text style={styles.logoutTxt}>Salir</Text>
        </TouchableOpacity>
      </View>

      {loading && page === 1 ? (
        <ActivityIndicator size="large" color="#FFD700" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={hasMore && !search ? <ActivityIndicator color="#FFD700" /> : null}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a0000' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 10, gap: 8 },
  search: { flex: 1, backgroundColor: '#2d0000', color: '#fff', borderRadius: 10, padding: 10, borderWidth: 1, borderColor: '#740001' },
  favBtn: { backgroundColor: '#2d0000', padding: 8, borderRadius: 10, borderWidth: 1, borderColor: '#740001' },
  logoutBtn: { backgroundColor: '#740001', padding: 8, borderRadius: 10 },
  logoutTxt: { color: '#FFD700', fontWeight: 'bold' },
  card: { flexDirection: 'row', backgroundColor: '#2d0000', margin: 8, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#740001' },
  img: { width: 80, height: 100, resizeMode: 'cover' },
  noImg: { backgroundColor: '#3d0000', justifyContent: 'center', alignItems: 'center' },
  info: { flex: 1, padding: 12, justifyContent: 'center' },
  name: { color: '#FFD700', fontWeight: 'bold', fontSize: 16, marginBottom: 4 },
  house: { color: '#ccc', fontSize: 13, marginBottom: 4 },
  detail: { color: '#aaa', fontSize: 12 },
});