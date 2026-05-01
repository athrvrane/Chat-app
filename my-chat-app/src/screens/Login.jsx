return (
  <div
    style={{
      padding: "40px",
      display: "flex",
      flexDirection: "column",
      gap: "10px",
    }}
  >
    <h1>Chat App</h1>
    <input
      type="email"
      placeholder="Email"
      value={email}
      onChange={(e) => setEmail(e.target.value)}
    />
    <input
      type="password"
      placeholder="Password"
      value={password}
      onChange={(e) => setPassword(e.target.value)}
    />
    <button onClick={handleLogin}>Login</button>

    <hr />
    <p style={{ color: "gray", fontSize: "12px" }}>
      Stuck? This button will force a test user creation:
    </p>
    <button
      onClick={async () => {
        // This ignores everything and just tries to sign you up/in directly
        const testEmail = "me@test.com";
        const testPass = "password123";
        const { error } = await supabase.auth.signUp({
          email: testEmail,
          password: testPass,
        });
        if (error)
          await supabase.auth.signInWithPassword({
            email: testEmail,
            password: testPass,
          });
        navigate("/chats");
      }}
      style={{ background: "#333", color: "white" }}
    >
      DEBUG: Create & Login Test User
    </button>
  </div>
);
