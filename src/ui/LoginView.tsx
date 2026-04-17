interface LoginViewProps {
  onSignIn: () => void;
}

export function LoginView({ onSignIn }: LoginViewProps) {
  return (
    <section className="login-view">
      <h2>Üdv a fogadási játékban!</h2>
      <p>
        Jelentkezz be Google-fiókkal, és kezdj el fogadni a szervező által
        kiírt eseményekre. A helyes tippekért pontokat kapsz, és bekerülsz a
        globális ranglistára.
      </p>
      <button type="button" className="primary" onClick={onSignIn}>
        Belépés Google-fiókkal
      </button>
    </section>
  );
}
