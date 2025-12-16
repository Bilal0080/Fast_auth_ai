import { User, AuthResponse, AuthErrorType } from "../types";

const MOCK_DELAY = 800;

// Helper to simulate network delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const loginUser = async (email: string, password: string): Promise<AuthResponse> => {
  await delay(MOCK_DELAY);

  // Simulating a "database" check
  const storedUsers = localStorage.getItem('fastauth_users');
  const users: User[] = storedUsers ? JSON.parse(storedUsers) : [];
  
  // Demo backdoor
  if (users.length === 0 && email === 'demo@example.com' && password === 'password') {
     const demoUser: User = {
        id: 'demo-123',
        name: 'Demo User',
        email: 'demo@example.com',
        createdAt: new Date().toISOString(),
        isVerified: true,
        provider: 'email'
     };
     return { user: demoUser, token: 'mock-jwt-token-demo' };
  }

  const foundUser = users.find(u => u.email === email);
  
  if (foundUser) {
     if (foundUser.isVerified === false) {
       return { error: AuthErrorType.EMAIL_NOT_VERIFIED };
     }
     return { user: foundUser, token: `mock-jwt-token-${foundUser.id}` };
  }

  return { error: AuthErrorType.INVALID_CREDENTIALS };
};

export const loginWithGithub = async (): Promise<AuthResponse> => {
  // Simulate OAuth redirect/popup delay
  await delay(1500);

  const storedUsers = localStorage.getItem('fastauth_users');
  const users: User[] = storedUsers ? JSON.parse(storedUsers) : [];

  // Simulate a specific GitHub user
  const githubEmail = "github_dev@example.com";
  let user = users.find(u => u.email === githubEmail);

  if (!user) {
    // Create new user from "GitHub" data
    user = {
      id: "gh-" + Math.random().toString(36).substring(7),
      name: "GitHub Developer",
      email: githubEmail,
      createdAt: new Date().toISOString(),
      isVerified: true, // OAuth providers usually verify emails
      provider: 'github',
      avatarUrl: "https://github.com/ghost.png", // Using GitHub's ghost user avatar as a generic placeholder or the actual one
      bio: "Open source contributor and coffee enthusiast."
    };
    users.push(user);
    localStorage.setItem('fastauth_users', JSON.stringify(users));
  } else {
    // Ensure provider is set if they logged in via email previously (linking accounts logic simplified)
    if (!user.provider) user.provider = 'github';
    if (!user.avatarUrl) user.avatarUrl = "https://github.com/ghost.png";
    // Update storage
    const index = users.findIndex(u => u.id === user?.id);
    if (index !== -1) {
        users[index] = user;
        localStorage.setItem('fastauth_users', JSON.stringify(users));
    }
  }

  return { user, token: `mock-jwt-token-${user.id}` };
};

export const loginWithGoogle = async (): Promise<AuthResponse> => {
  // Simulate OAuth redirect/popup delay
  await delay(1500);

  const storedUsers = localStorage.getItem('fastauth_users');
  const users: User[] = storedUsers ? JSON.parse(storedUsers) : [];

  // Simulate a specific Google user
  const googleEmail = "google_user@example.com";
  let user = users.find(u => u.email === googleEmail);

  if (!user) {
    // Create new user from "Google" data
    user = {
      id: "goog-" + Math.random().toString(36).substring(7),
      name: "Google User",
      email: googleEmail,
      createdAt: new Date().toISOString(),
      isVerified: true,
      provider: 'google',
      avatarUrl: "https://ui-avatars.com/api/?name=Google+User&background=0D8ABC&color=fff", // Generic placeholder
      bio: "Cloud enthusiast and workspace power user."
    };
    users.push(user);
    localStorage.setItem('fastauth_users', JSON.stringify(users));
  } else {
    // Ensure provider is set
    if (!user.provider) user.provider = 'google';
    if (!user.avatarUrl) user.avatarUrl = "https://ui-avatars.com/api/?name=Google+User&background=0D8ABC&color=fff";
    
    const index = users.findIndex(u => u.id === user?.id);
    if (index !== -1) {
        users[index] = user;
        localStorage.setItem('fastauth_users', JSON.stringify(users));
    }
  }

  return { user, token: `mock-jwt-token-${user.id}` };
};

export const registerUser = async (name: string, email: string, password: string): Promise<AuthResponse> => {
  await delay(MOCK_DELAY);

  const storedUsers = localStorage.getItem('fastauth_users');
  const users: User[] = storedUsers ? JSON.parse(storedUsers) : [];

  if (users.some(u => u.email === email)) {
    return { error: AuthErrorType.USER_EXISTS };
  }

  const verificationToken = Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2);

  const newUser: User = {
    id: Math.random().toString(36).substring(7),
    name,
    email,
    createdAt: new Date().toISOString(),
    isVerified: false, // Default to false
    verificationToken: verificationToken,
    provider: 'email'
  };

  users.push(newUser);
  localStorage.setItem('fastauth_users', JSON.stringify(users));

  // SIMULATION: Log the verification link to console so the user can test it
  console.group("📧 Email Service Simulation");
  console.log(`To: ${email}`);
  console.log(`Subject: Verify your FastAuth account`);
  console.log(`Link: ${window.location.origin}/#/verify?token=${verificationToken}`);
  console.groupEnd();

  // Return success, but NO token (user is not logged in yet)
  return { user: newUser };
};

export const verifyEmail = async (token: string): Promise<AuthResponse> => {
  await delay(MOCK_DELAY);
  
  const storedUsers = localStorage.getItem('fastauth_users');
  if (!storedUsers) return { error: AuthErrorType.INVALID_TOKEN };

  const users: User[] = JSON.parse(storedUsers);
  const userIndex = users.findIndex(u => u.verificationToken === token);

  if (userIndex === -1) {
    return { error: AuthErrorType.INVALID_TOKEN };
  }

  // Update user
  users[userIndex].isVerified = true;
  users[userIndex].verificationToken = undefined; // Consume token
  
  localStorage.setItem('fastauth_users', JSON.stringify(users));
  
  const user = users[userIndex];
  return { user, token: `mock-jwt-token-${user.id}` };
};

export const resendVerificationEmail = async (email: string): Promise<boolean> => {
  await delay(MOCK_DELAY);
  
  const storedUsers = localStorage.getItem('fastauth_users');
  if (!storedUsers) return false;

  const users: User[] = JSON.parse(storedUsers);
  const user = users.find(u => u.email === email);

  if (user && !user.isVerified && user.verificationToken) {
    console.group("📧 Email Service Simulation (Resend)");
    console.log(`To: ${email}`);
    console.log(`Subject: Verify your FastAuth account (Resend)`);
    console.log(`Link: ${window.location.origin}/#/verify?token=${user.verificationToken}`);
    console.groupEnd();
    return true;
  }
  return false;
};

export const resetPassword = async (email: string): Promise<void> => {
  await delay(MOCK_DELAY);
  
  const storedUsers = localStorage.getItem('fastauth_users');
  const users: User[] = storedUsers ? JSON.parse(storedUsers) : [];
  const user = users.find(u => u.email === email);

  console.group("📧 Email Service Simulation (Password Reset)");
  console.log(`To: ${email}`);
  
  if (user) {
    const resetToken = Math.random().toString(36).substring(7);
    console.log(`Subject: Reset your FastAuth password`);
    console.log(`Link: ${window.location.origin}/#/reset-password?token=${resetToken}`);
    console.log(`(This is a simulation. In a real app, this would be a secure link sent to the user.)`);
  } else {
    // Security best practice: Don't reveal if user exists, but for simulation we log it.
    console.log(`Subject: Password reset requested`);
    console.log(`[Internal Log]: User not found. Sending generic 'if account exists' email.`);
  }
  
  console.groupEnd();
  return;
};

export const updateUserAvatar = async (userId: string, avatarUrl: string): Promise<User | null> => {
  await delay(500); // Simulate network
  const storedUsers = localStorage.getItem('fastauth_users');
  if (!storedUsers) return null;

  const users: User[] = JSON.parse(storedUsers);
  const index = users.findIndex(u => u.id === userId);

  if (index !== -1) {
    users[index].avatarUrl = avatarUrl;
    localStorage.setItem('fastauth_users', JSON.stringify(users));
    return users[index];
  }
  return null;
};

export const logoutUser = async (): Promise<void> => {
  await delay(200);
  // Clear any session tokens if we were using cookies/storage
};