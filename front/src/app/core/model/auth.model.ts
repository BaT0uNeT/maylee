export interface Credentials {
  username: string;
  password: string;
}

export interface Registration extends Credentials {
  invitationCode: string;
}

// Compte connecté
export interface Account {
  username: string;
  admin: boolean;
}

// Réponse de l'API à la connexion et à l'inscription
export interface Session {
  token: string;
  username: string;
}
