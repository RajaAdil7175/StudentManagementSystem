import React, { useState, useEffect, useContext } from "react";
import { StatusBar, ActivityIndicator, View, Text, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Import Auth Context & Config Loader
import { AuthProvider, AuthContext } from "./context/AuthContext";
import { loadConfigUrl } from "./config";

// Import Screens
import Splash from "./screens/Splash";
import Login from "./screens/Login";
import Register from "./screens/Register";
import Dashboard from "./screens/Dashboard";
import StudentList from "./screens/StudentList";
import StudentDetails from "./screens/StudentDetails";
import AddEditStudent from "./screens/AddEditStudent";
import CourseList from "./screens/CourseList";
import Attendance from "./screens/Attendance";
import Grades from "./screens/Grades";
import Settings from "./screens/Settings";

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { token, loading } = useContext(AuthContext);
  const [isSplashFinished, setIsSplashFinished] = useState(false);
  const [configLoaded, setConfigLoaded] = useState(false);

  // Load backend configuration URL before anything else runs
  useEffect(() => {
    const initConfig = async () => {
      await loadConfigUrl();
      setConfigLoaded(true);
    };
    initConfig();
  }, []);

  // Show beautiful Splash Screen for at least 2.2 seconds
  if (!configLoaded || !isSplashFinished) {
    return <Splash onFinish={() => setIsSplashFinished(true)} />;
  }

  // If configuration is ready and Splash is done, but Auth Context is still loading token profile
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Connecting to portal...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar barStyle="light-content" backgroundColor="#4F46E5" />
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: "#4F46E5", // Elegant Indigo header background
          },
          headerTintColor: "#FFFFFF", // White text for header buttons/title
          headerTitleStyle: {
            fontWeight: "bold",
            fontSize: 18,
          },
          contentStyle: {
            backgroundColor: "#F8FAFC", // Sleek Slate-100 screen background
          },
        }}
      >
        {token == null ? (
          // Auth Stack Screens
          <>
            <Stack.Screen
              name="Login"
              component={Login}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Register"
              component={Register}
              options={{ headerShown: false }}
            />
          </>
        ) : (
          // Authenticated App Stack Screens
          <>
            <Stack.Screen
              name="Dashboard"
              component={Dashboard}
              options={{ title: "🎓 Student Portal" }}
            />
            <Stack.Screen
              name="StudentList"
              component={StudentList}
              options={{ title: "Student Directory" }}
            />
            <Stack.Screen
              name="StudentDetails"
              component={StudentDetails}
              options={{ title: "Student Profile" }}
            />
            <Stack.Screen
              name="AddEditStudent"
              component={AddEditStudent}
              options={({ route }) => ({
                title: route.params?.studentId ? "✏️ Edit Student" : "➕ Add Student",
              })}
            />
            <Stack.Screen
              name="CourseList"
              component={CourseList}
              options={{ title: "Course Registry" }}
            />
            <Stack.Screen
              name="Attendance"
              component={Attendance}
              options={{ title: "Attendance Tracker" }}
            />
            <Stack.Screen
              name="Grades"
              component={Grades}
              options={{ title: "Academic Grades" }}
            />
            <Stack.Screen
              name="Settings"
              component={Settings}
              options={{ title: "Portal Settings" }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: "#64748B",
    fontWeight: "500",
  },
});