const API_KEY = "3xJYGvojybsRnY5fmwAYYzQdjG0svFkN";
const BASE_URL = "https://app.ticketmaster.com/discovery/v2/events.json";

export async function searchEvents({
  keyword = "",
  classificationName = "",
  city = "",
  page = 0,
}) {
  const params = new URLSearchParams({
    apikey: API_KEY,
    keyword,
    classificationName,
    city,
    page: String(page),
  });

  const url = `${BASE_URL}?${params.toString()}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data._embedded?.events) {
      return {
        events: data._embedded.events,
        page: data.page,
      };
    } else {
      return {
        events: [],
        page: { totalPages: 0, number: 0 },
      };
    }
  } catch (error) {
    console.error("Ticketmaster API error:", error);
    throw error;
  }
}
