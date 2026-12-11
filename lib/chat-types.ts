export type ChatLink = {
  label: string;
  href: string;
};

export type ChatAudio = {
  recitationId: string;
  title: string;
};

export type ChatReply = {
  text: string;
  link?: ChatLink;
  audio?: ChatAudio;
};
