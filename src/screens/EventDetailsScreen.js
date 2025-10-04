import { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Button,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useIsFocused } from "@react-navigation/native";
import Toast from "react-native-toast-message";

export default function EventDetailScreen({ route }) {
  const event = route?.params?.event;
  const [isFavorite, setIsFavorite] = useState(false);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused && event) {
      checkIfFavorite();
    }
  }, [isFocused]);

  const checkIfFavorite = async () => {
    try {
      const stored = await AsyncStorage.getItem("favorites");
      const parsed = stored ? JSON.parse(stored) : [];
      const exists = parsed.some((fav) => fav.id === event.id);
      setIsFavorite(exists);
    } catch (err) {
      console.error("Error reading favorites:", err);
    }
  };

  const toggleFavorite = async () => {
    try {
      const stored = await AsyncStorage.getItem("favorites");
      let parsed = stored ? JSON.parse(stored) : [];

      if (isFavorite) {
        parsed = parsed.filter((fav) => fav.id !== event.id);
        Toast.show({
          type: "info",
          text1: "Event was removed from favorites!",
          visibilityTime: 1500,
        });
      } else {
        parsed.push(event);
        Toast.show({
          type: "success",
          text1: "Event was added to favorites!",
          visibilityTime: 1500,
        });
      }

      await AsyncStorage.setItem("favorites", JSON.stringify(parsed));
      setIsFavorite(!isFavorite);
    } catch (err) {
      console.error("Error updating favorites:", err);
    }
  };

  if (!event) {
    return (
      <View style={styles.center}>
        <Text>No event selected.</Text>
      </View>
    );
  }

  const date = event.dates?.start?.localDate;
  const time = event.dates?.start?.localTime;
  const venue = event._embedded?.venues?.[0];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {event.images?.[0]?.url && (
        <Image source={{ uri: event.images[0].url }} style={styles.image} />
      )}

      <Text style={styles.title}>{event.name}</Text>
      <Text style={styles.info}>
        Date: {date} {time ? `at ${time}` : ""}
      </Text>

      {venue && (
        <Text style={styles.info}>
          Venue: {venue.name}, {venue.city?.name}, {venue.country?.name}
        </Text>
      )}

      {event.info && <Text style={styles.description}>{event.info}</Text>}

      <View style={{ marginTop: 20 }}>
        <Button
          title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
          onPress={toggleFavorite}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    alignItems: "center",
    paddingTop: 40,
  },
  image: {
    width: "100%",
    height: 200,
    marginBottom: 16,
    borderRadius: 10,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  info: {
    fontSize: 16,
    color: "#555",
    marginBottom: 6,
    textAlign: "center",
  },
  description: {
    fontSize: 15,
    color: "#666",
    marginTop: 12,
    textAlign: "center",
  },
});
