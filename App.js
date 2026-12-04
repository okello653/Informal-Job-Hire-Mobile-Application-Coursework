import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from './LoginScreen';
import CreateAccountScreen from './CreateAccountScreen';
import WorkerDashboard from './WorkerDashboard';
import ClientDashboard from './ClientDashboard';
import PostJobScreen from './PostJobScreen';
import MyJobsScreen from './MyJobsScreen';
import JobDetailsScreen from './JobDetailsScreen';
import ApplicantsScreen from './ApplicantsScreen';
import MessagesScreen from './MessagesScreen';
import ChatScreen from './ChatScreen';
import MyApplicationsScreen from './MyApplicationsScreen';
import WorkerJobDetailsScreen from './WorkerJobDetailsScreen';
import AdminDashboard from './AdminDashboard';
import AdminAddUserScreen from './AdminAddUserScreen';
import AdminManageUsersScreen from './AdminManageUsersScreen';
import AdminManageJobsScreen from './AdminManageJobsScreen';
import AdminReportScreen from './AdminReportScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="CreateAccount" component={CreateAccountScreen} />
        <Stack.Screen name="WorkerDashboard" component={WorkerDashboard} />
        <Stack.Screen name="ClientDashboard" component={ClientDashboard} />
        <Stack.Screen name="PostJob" component={PostJobScreen} />
        <Stack.Screen name="MyJobs" component={MyJobsScreen} />
        <Stack.Screen name="JobDetails" component={JobDetailsScreen} />
        <Stack.Screen name="Applicants" component={ApplicantsScreen} />
        <Stack.Screen name="Messages" component={MessagesScreen} />
        <Stack.Screen name="Chat" component={ChatScreen} />
        <Stack.Screen name="MyApplications" component={MyApplicationsScreen} />
        <Stack.Screen name="WorkerJobDetails" component={WorkerJobDetailsScreen} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
        <Stack.Screen name="AdminAddUser" component={AdminAddUserScreen} />
        <Stack.Screen name="AdminManageUsers" component={AdminManageUsersScreen} />
        <Stack.Screen name="AdminManageJobs" component={AdminManageJobsScreen} />
        <Stack.Screen name="AdminReport" component={AdminReportScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}