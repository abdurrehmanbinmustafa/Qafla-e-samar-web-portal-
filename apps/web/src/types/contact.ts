export type ContactTopic = "UMRAH" | "BOOKING" | "GENERAL";

export type ContactMessagePayload = {
  name: string;
  email: string;
  phone: string;
  topic: ContactTopic;
  message: string;
};

export type ContactMessageResult = {
  reference: string;
  status: "QUEUED";
  message: string;
};