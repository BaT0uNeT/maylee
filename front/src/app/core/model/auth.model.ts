export interface Credentials {
  username: string;
  password: string;
}

export interface Registration extends Credentials {
  invitationCode: string;
}

// Réponse de l'API à la connexion et à l'inscription
export interface Session {
  token: string;
  username: string;
}
