import Footer from './components/Footer';
import LibraryPage from './components/LibraryPage';
import MobileBottomNav from './components/MobileBottomNav';
import Navbar from './components/Navbar';
import ToastContainer from './components/ToastContainer';
import { AreaProvider } from './context/AreaContext';
import { AuthProvider } from './context/AuthContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import {
  AccountAuthPage,
  AccountBookingsPage,
  AccountCardPage,
  AccountOrdersPage,
  AccountOverviewPage,
  AccountSettingsPage,
  ProtectedAccountRoute,
} from './pages/AccountPages';
import AccountSalesPage from './pages/AccountSalesPage';
import BooksPage from './pages/BooksPage';
import HomePage from './pages/HomePage';
import ReadingSpacesPage from './pages/ReadingSpacesPage';
import { SellLandingPage, SellWizardPage } from './pages/SellPages';
import {
  CartPage,
  HobbyHubPage,
} from './pages/SecondaryPages';

function AppRoutes() {
  const { pathname, searchParams, navigate } = useRouter();

  if (pathname === '/auth') {
    const modeParam = searchParams.get('mode');
    const initialMode = modeParam === 'signup' ? 'signup' : 'signin';
    return (
      <LibraryPage
        initialMode={initialMode}
        initialLit={false}
        onBack={() => navigate('/')}
      />
    );
  }

  let content;
  if (pathname === '/books') {
    content = <BooksPage />;
  } else if (pathname === '/reading-spaces') {
    content = <ReadingSpacesPage />;
  } else if (pathname === '/hobby-hub') {
    content = <HobbyHubPage />;
  } else if (pathname === '/sell' || pathname === '/sell-a-book') {
    content = <SellLandingPage />;
  } else if (pathname === '/sell/new') {
    content = (
      <ProtectedAccountRoute>
        <SellWizardPage />
      </ProtectedAccountRoute>
    );
  } else if (pathname === '/cart') {
    content = <CartPage />;
  } else if (pathname === '/account') {
    content = <AccountOverviewPage />;
  } else if (pathname === '/account/sign-in') {
    content = <AccountAuthPage initialMode="signin" />;
  } else if (pathname === '/account/sign-up') {
    content = <AccountAuthPage initialMode="signup" />;
  } else if (pathname === '/account/card') {
    content = (
      <ProtectedAccountRoute>
        <AccountCardPage />
      </ProtectedAccountRoute>
    );
  } else if (pathname === '/account/bookings') {
    content = (
      <ProtectedAccountRoute>
        <AccountBookingsPage />
      </ProtectedAccountRoute>
    );
  } else if (pathname === '/account/orders') {
    content = (
      <ProtectedAccountRoute>
        <AccountOrdersPage />
      </ProtectedAccountRoute>
    );
  } else if (pathname === '/account/sales') {
    content = (
      <ProtectedAccountRoute>
        <AccountSalesPage />
      </ProtectedAccountRoute>
    );
  } else if (pathname === '/account/settings') {
    content = (
      <ProtectedAccountRoute>
        <AccountSettingsPage />
      </ProtectedAccountRoute>
    );
  } else {
    content = <HomePage />;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1 }}>{content}</main>
      <Footer />
      <MobileBottomNav />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AreaProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </AreaProvider>
    </RouterProvider>
  );
}
