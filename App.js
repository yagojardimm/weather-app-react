import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator, 
  Keyboard
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function App() {
  const [city, setCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_KEY = '5a78dc3e5a78db24bd0fca847b8fc317';

  const getWeatherIcon = (condition) => {
    if (!condition) return 'weather-cloudy';
    switch (condition.toLowerCase()) {
      case 'clear': return 'weather-sunny';
      case 'clouds': return 'weather-cloudy';
      case 'rain': return 'weather-rainy';
      case 'drizzle': return 'weather-partly-rainy';
      case 'thunderstorm': return 'weather-lightning';
      case 'snow': return 'weather-snowy';
      case 'mist': 
      case 'smoke':
      case 'haze':
      case 'fog': return 'weather-fog';
      default: return 'weather-cloudy';
    }
  };

  const getIconColor = (condition) => {
    if (!condition) return '#666';
    switch (condition.toLowerCase()) {
      case 'clear': return '#FFD700'; 
      case 'rain': 
      case 'drizzle': return '#4a90e2'; 
      case 'thunderstorm': return '#663399'; 
      default: return '#666'; 
    }
  };

  const fetchWeather = async () => {
    if (city.trim() === '') {
      alert('Por favor, digite o nome de uma cidade.');
      return;
    }

    setLoading(true);
    setError(null);
    setWeatherData(null);
    Keyboard.dismiss();

    try {
      // 1. CODIFICAR O NOME (resolve problemas com espaços e acentos)
      const cityEncoded = encodeURIComponent(city);

      // 2. BUSCAR COORDENADAS E ESTADO (Usando HTTPS agora)
      const geoResponse = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${cityEncoded}&limit=1&appid=${API_KEY}`
      );
      const geoData = await geoResponse.json();

      if (geoData.length === 0) {
        setError("Cidade não encontrada 😔");
        setLoading(false);
        return;
      }

      // Pegamos os dados (Latitude, Longitude, Estado)
      const { lat, lon, state, name, country } = geoData[0];

      // 3. BUSCAR O CLIMA USANDO LATITUDE E LONGITUDE
      const weatherResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=pt_br`
      );
      const weatherDataResult = await weatherResponse.json();

      if (weatherResponse.ok) {
        setWeatherData({
          ...weatherDataResult,
          stateName: state || '', // Se não tiver estado, deixa vazio
          cityName: name,
          country: country
        });
      } else {
        setError("Erro ao buscar clima.");
      }

    } catch (e) {
      console.log(e); // Ajuda a ver erros no console (F12)
      setError("Erro de conexão.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.backgroundContainer}>
      <View style={styles.cardContainer}>
        
        <View style={styles.header}>
          <Text style={styles.title}>Clima Agora</Text>
          <MaterialCommunityIcons name="weather-partly-cloudy" size={28} color="#4a90e2" />
        </View>

        <View style={styles.inputContainer}>
          <MaterialCommunityIcons name="magnify" size={24} color="#999" style={{marginRight: 10}} />
          <TextInput
            style={styles.input}
            placeholder="Buscar cidade..."
            placeholderTextColor="#999"
            value={city}
            onChangeText={setCity}
            onSubmitEditing={fetchWeather}
          />
          <TouchableOpacity style={styles.button} onPress={fetchWeather}>
            <Text style={styles.buttonText}>IR</Text>
          </TouchableOpacity>
        </View>

        {loading && <ActivityIndicator size="large" color="#4a90e2" style={{marginTop: 20}} />}
        
        {error && (
          <View style={styles.errorBox}>
            <MaterialCommunityIcons name="alert-circle" size={20} color="#d32f2f" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {weatherData && (
          <View style={styles.resultBox}>
            
            {/* NOME DA CIDADE */}
            <Text style={styles.cityName}>
              {weatherData.cityName}
            </Text>

            {/* ESTADO E PAÍS (Agora vai aparecer) */}
            <View style={styles.locationBadge}>
              <MaterialCommunityIcons name="map-marker" size={16} color="#666" />
              <Text style={styles.stateName}>
                 {weatherData.stateName ? `${weatherData.stateName}, ` : ''}{weatherData.country}
              </Text>
            </View>
            
            <View style={styles.mainInfo}>
              <MaterialCommunityIcons 
                name={getWeatherIcon(weatherData.weather[0].main)} 
                size={90} 
                color={getIconColor(weatherData.weather[0].main)} 
              />
              <Text style={styles.temperature}>{Math.round(weatherData.main.temp)}°</Text>
            </View>
            
            <Text style={styles.description}>
              {weatherData.weather[0].description}
            </Text>

            <View style={styles.divider} />
            
            <View style={styles.detailsRow}>
               <View style={styles.detailItem}>
                 <MaterialCommunityIcons name="water-percent" size={24} color="#4a90e2" />
                 <Text style={styles.detailLabel}>Umidade</Text>
                 <Text style={styles.detailValue}>{weatherData.main.humidity}%</Text>
               </View>
               <View style={styles.detailLine} />
               <View style={styles.detailItem}>
                 <MaterialCommunityIcons name="weather-windy" size={24} color="#888" />
                 <Text style={styles.detailLabel}>Vento</Text>
                 <Text style={styles.detailValue}>{weatherData.wind.speed} m/s</Text>
               </View>
               <View style={styles.detailLine} />
               <View style={styles.detailItem}>
                 <MaterialCommunityIcons name="thermometer" size={24} color="#ff6b6b" />
                 <Text style={styles.detailLabel}>Sensação</Text>
                 <Text style={styles.detailValue}>{Math.round(weatherData.main.feels_like)}°</Text>
               </View>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backgroundContainer: {
    flex: 1,
    backgroundColor: '#E0F7FA',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  cardContainer: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#fff',
    borderRadius: 25,
    padding: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 50,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  button: {
    backgroundColor: '#4a90e2',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 10,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  errorBox: {
    flexDirection: 'row',
    backgroundColor: '#ffebee',
    padding: 10,
    borderRadius: 10,
    marginTop: 15,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  errorText: {
    color: '#d32f2f',
    fontWeight: '600',
  },
  resultBox: {
    marginTop: 25,
    alignItems: 'center',
  },
  cityName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#333',
    marginBottom: 5,
    textAlign: 'center',
  },
  // Novo estilo para a linha da localização
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 4,
  },
  stateName: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500'
  },
  mainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  temperature: {
    fontSize: 70,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 15,
  },
  description: {
    fontSize: 20,
    color: '#666',
    textTransform: 'capitalize',
    marginBottom: 20,
  },
  divider: {
    height: 1,
    width: '100%',
    backgroundColor: '#eee',
    marginBottom: 20,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  detailItem: {
    alignItems: 'center',
    flex: 1,
  },
  detailLine: {
    width: 1,
    height: '100%',
    backgroundColor: '#eee',
  },
  detailLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 5,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 2,
  }
});