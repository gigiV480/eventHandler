import { useState } from "react";
import {
  View,
  TextInput,
  Button,
  FlatList,
  Text,
  StyleSheet,
  ActivityIndicator,
  Keyboard,
} from "react-native";

import { searchEvents } from "../api/ticketmaster";

export default function HomeScreen({ navigation }) {
  const [keyword, setKeyword] = useState("");
  const [city, setCity] = useState("");
  const [eventType, setEventType] = useState("");
  const [events, setEvents] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMorePages, setHasMorePages] = useState(true);

  const handleSearch = async () => {
    Keyboard.dismiss();
    setLoading(true);
    setPage(0);
    try {
      const { events: results, page: pageInfo } = await searchEvents({
        keyword,
        classificationName: eventType,
        city,
        page: 0,
      });

      setEvents(results);
      setHasMorePages(pageInfo.number < pageInfo.totalPages - 1);
      setPage(1);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const loadMore = async () => {
    if (!hasMorePages || loading) return;

    setLoading(true);
    try {
      const { events: nextPageEvents, page: pageInfo } = await searchEvents({
        keyword,
        classificationName: eventType,
        city,
        page,
      });

      setEvents((prevEvents) => [...prevEvents, ...nextPageEvents]);
      setHasMorePages(pageInfo.number < pageInfo.totalPages - 1);
      setPage((prevPage) => prevPage + 1);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  const renderItem = ({ item }) => (
    <View style={styles.eventCard}>
      <Text style={styles.title}>{item.name}</Text>
      <Text style={styles.date}>{item.dates?.start?.localDate}</Text>
      <Text style={styles.venue}>
        {item._embedded?.venues?.[0]?.name},{" "}
        {item._embedded?.venues?.[0]?.city?.name}
      </Text>
      <Button
        title="View Details"
        onPress={() => navigation.navigate("EventDetails", { event: item })}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchSection}>
        <TextInput
          placeholder="Search keyword"
          value={keyword}
          onChangeText={setKeyword}
          style={styles.input}
        />
        <TextInput
          placeholder="City"
          value={city}
          onChangeText={setCity}
          style={styles.input}
        />
        <TextInput
          placeholder="Event Type (e.g. music, sports)"
          value={eventType}
          onChangeText={setEventType}
          style={styles.input}
        />
        <Button title="Search" onPress={handleSearch} />
      </View>

      {loading && page === 0 ? (
        <ActivityIndicator size="large" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={events}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            loading && page > 0 ? <ActivityIndicator size="small" /> : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 10,
    paddingTop: 40,
    backgroundColor: "#f9f9f9",
  },
  searchSection: {
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
    padding: 10,
    marginBottom: 10,
    borderRadius: 8,
  },
  eventCard: {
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
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 4,
    color: "#333",
  },
  date: {
    color: "#555",
    fontSize: 14,
    marginBottom: 2,
  },
  venue: {
    color: "#777",
    fontSize: 14,
    marginBottom: 10,
  },
});
