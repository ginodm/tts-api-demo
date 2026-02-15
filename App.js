import React, { useState, useEffect, useRef} from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Button, TextInput, ActivityIndicator } from 'react-native';
import uuid from 'react-native-uuid';
import * as Speech from 'expo-speech';
import axios from 'axios';
import LottieView from 'lottie-react-native';

export default function App() {

  const [sessionId, setSessionId] = useState(null);
  const [text, setText] = useState("");

  const [resp, setResp] = useState("");
  const [loading, setLoading] = useState(false); // stato per il caricamento

  const [speaking, setSpeaking] = useState(false);
  {/** crea un contenitore persistente tra i render */}
  const animationRef = useRef(null);
  {/**esegue codice quando succede qualcosa nel ciclo di vita del componente.
    * Significa: SOLO al primo render.
    */}
  useEffect(() => {
    // Genera l'ID una sola volta quando l'app parte
    setSessionId(uuid.v4());
  }, []);

  const stopAnimation = () => {
    animationRef.current?.pause();
  };

  const sendRequest = async () => {

    // Creazione oggetto con due proprietà
    const payload = {
      sessionId: sessionId,
      text: text
    };

    try {
      setLoading(true);
      setResp("");

      // ==============================
      // CHIAMATA SERVER DISABILITATA
      // ==============================
      /*
      const response = await axios.post(
        'http://10.118.233.77:8080/intent/detect',
        payload
      );
      const serverText = response.data.response;
      */

      // ==============================
      // SIMULAZIONE RISPOSTA SERVER
      // ==============================
      // Simula latenza rete (1 secondo)
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Il "server" ripete ciò che ha scritto l’utente
      const serverText = `Hai detto: ${text}`;

      // Avvia animazione
      animationRef.current?.play();

      setResp(serverText);

      Speech.speak(serverText, {
        language: "it-IT",
        onDone: () => stopAnimation(),
        onStopped: () => stopAnimation(),
      });

      console.log('✅ Risposta simulata:', serverText);

    } catch (error) {
      setResp(`❌ Errore nella richiesta: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };


  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fai una domanda</Text>
      <LottieView
        ref={animationRef}
        source={require("./assets/talking-avatar.json")}
        autoPlay={false}
        loop={true}
        style={{ width: 250, height: 250 }}
      />
      <TextInput
        style={styles.input}       
        value={text}
        onChangeText={setText}
      />
      <Button
        title={loading ? "Attendere..." : "Speak"}
        onPress={sendRequest}
        disabled={loading || !text} // Disabilitato se loading o text vuoto
      />
       {loading && <ActivityIndicator size="large" color="#0000ff" style={{ marginTop: 10 }} />}
       <Text style={styles.title}>Risposta: {resp}</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, // Occupa tutto lo spazio disponibile
    justifyContent: 'center', // Centra verticalmente il contenuto
    alignItems: 'center', // Centra orizzontalmente il contenuto
    padding: 20, // Aggiunge un padding di 20 unità
    backgroundColor: "#ffffffff",
  },
  title: {
    fontSize: 24, // Dimensione del testo
    fontWeight: 'bold', // Testo in grassetto
    marginBottom: 10, // Margine inferiore di 10 unità
  },
  subtitle: {
    fontSize: 16, // Dimensione del testo
    color: '#666', // Colore del testo
    textAlign: 'center', // Allinea il testo al centro
  },
  input: {
    height: 40, // Altezza del campo di input
    borderColor: 'gray', // Colore del bordo
    borderWidth: 1, // Larghezza del bordo
    marginBottom: 10, // Margine inferiore di 10 unità
    paddingHorizontal: 10, // Padding orizzontale di 10 unità
    width: '80%', // Larghezza del campo di input
  },
  picker: {
    height: 50, // Altezza del menu a discesa
    width: '80%', // Larghezza del menu a discesa
    marginBottom: 10, // Margine inferiore di 10 unità
  },
  result: {
    fontSize: 18, // Dimensione del testo
    marginTop: 10, // Margine superiore di 10 unità
  },
});
