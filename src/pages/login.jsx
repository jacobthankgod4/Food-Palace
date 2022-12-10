import { Navigate } from "react-router-dom";
import AsideScreen from "../components/asideScreen";
import LoginScreen from "../components/loginScreen";
import { useAuth } from "../context/authContext";

function Login() {
  const { user, ready } = useAuth();

  if (ready && user) {
    let hasPending = false;
    try {
      hasPending = Boolean(
        window.sessionStorage.getItem("foodpalace:pendingCheckout"),
      );
    } catch {
      // ignore
    }
    return <Navigate to={hasPending ? "/checkout" : "/account"} replace />;
  }

  return (
    <div className="page-wrap flex max-w-5xl flex-col items-center gap-8 py-10 md:flex-row md:items-stretch md:gap-12 md:py-16">
      <AsideScreen />
      <div className="flex flex-1 items-center justify-center py-2 md:py-8">
        {!ready ? (
          <p className="text-stone-600">Checking your session…</p>
        ) : (
          <LoginScreen />
        )}
      </div>
    </div>
  );
}

export default Login;
