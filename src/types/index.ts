export interface Property {
  id?: string;
  title: string;
  description: string;
  price: number;
  location: string;
  type: 'Apartment' | 'House' | 'Land' | 'Commercial';
  status: 'Draft' | 'Published' | 'Sold';
  agentId: string;
  createdAt: string;
  platforms: string[];
}

export interface Agent {
  id?: string;
  name: string;
  specialization: string;
  personality: string;
  status: 'Active' | 'Idle' | 'Negotiating';
  stats: {
    listingsCount: number;
    dealsClosed: number;
  };
}

export interface Message {
  role: 'agent' | 'client';
  text: string;
  timestamp: string;
}

export interface Chat {
  id?: string;
  propertyId: string;
  agentId: string;
  clientName: string;
  messages: Message[];
  status: 'Open' | 'Closed' | 'Deal';
}
