import { useEffect, useState } from "react";
import Toast from "react-native-toast-message";

import {
  View,
  Text,
  FlatList,
  Button,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useIsFocused } from "@react-navigation/native";

export default function FavoritesScreen({ navigation }) {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      loadFavorites();
    }
  }, [isFocused]);

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const stored = await AsyncStorage.getItem("favorites");
      const parsed = stored ? JSON.parse(stored) : [];
      setFavorites(parsed);
    } catch (err) {
      console.error("Error loading favorites:", err);
    }
    setLoading(false);
  };

  const removeFavorite = async (eventId) => {
    try {
      const updated = favorites.filter((event) => event.id !== eventId);
      await AsyncStorage.setItem("favorites", JSON.stringify(updated));
      setFavorites(updated);
      Toast.show({
        type: "info",
        text1: "Event was removed from favorites!",
        visibilityTime: 1500,
      });
    } catch (err) {
      console.error("Error removing favorite:", err);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.title}>{item.name}</Text>
      <Text style={styles.subtitle}>
        {item.dates?.start?.localDate} — {item._embedded?.venues?.[0]?.name}
      </Text>
      <View style={styles.buttons}>
        <Button
          title="View Details"
          onPress={() => navigation.navigate("EventDetails", { event: item })}
        />
        <Button
          title="Remove"
          color="red"
          onPress={() => removeFavorite(item.id)}
        />
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (favorites.length === 0) {
    return (
      <View style={styles.center}>
        <Text>No favorite events yet.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={favorites}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      contentContainerStyle={{ padding: 10 }}
      style={styles.container}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 40,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  subtitle: {
    color: "#555",
    marginBottom: 10,
  },
  buttons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
