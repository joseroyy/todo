export interface Task {
    id: string;
    userId: string;
    title: string;
    description?: string;
    priority: 'High' | 'Medium' | 'Low';
    deadline: any; // Firestore Timestamp
    isCompleted: boolean;
    createdAt: any;
}

export type RootStackParamList = {
    Login: undefined;
    Register: undefined;
    Home: undefined;
    AddTask: undefined;
};
