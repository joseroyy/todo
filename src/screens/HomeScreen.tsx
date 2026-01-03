
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { theme } from '../theme';

import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

export const HomeScreen = () => {
    const navigation = useNavigation<any>();
    const [tasks, setTasks] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const user = auth().currentUser;
        if (!user) return;

        const subscriber = firestore()
            .collection('tasks')
            .where('userId', '==', user.uid)
            .onSnapshot(querySnapshot => {
                const tasksList: any[] = [];
                querySnapshot.forEach(documentSnapshot => {
                    tasksList.push({
                        ...documentSnapshot.data(),
                        id: documentSnapshot.id,
                    });
                });

                // Sort by Priority (High > Medium > Low) then by Deadline
                const priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
                tasksList.sort((a, b) => {
                    const diffPriority = priorityOrder[b.priority as keyof typeof priorityOrder] - priorityOrder[a.priority as keyof typeof priorityOrder];
                    if (diffPriority !== 0) return diffPriority;

                    // Sort by Deadline (Ascending)
                    const dateA = a.deadline?.toDate ? a.deadline.toDate() : new Date();
                    const dateB = b.deadline?.toDate ? b.deadline.toDate() : new Date();
                    return dateA.getTime() - dateB.getTime();
                });

                setTasks(tasksList);
                setLoading(false);
            }, error => {
                console.error(error);
                setLoading(false);
            });

        return () => subscriber();
    }, []);

    const handleLogout = async () => {
        await auth().signOut();
        navigation.replace('Login');
    };

    const handleToggleComplete = async (taskId: string, currentStatus: boolean) => {
        try {
            await firestore().collection('tasks').doc(taskId).update({
                isCompleted: !currentStatus,
            });
        } catch (error) {
            console.error(error);
        }
    };

    const handleDelete = async (taskId: string) => {
        try {
            await firestore().collection('tasks').doc(taskId).delete();
        } catch (error) {
            console.error(error);
        }
    };

    const isOverdue = (deadline: any) => {
        if (!deadline) return false;
        const date = deadline.toDate ? deadline.toDate() : new Date(deadline);
        return date < new Date();
    };

    const renderItem = ({ item }: { item: any }) => {
        const date = item.deadline?.toDate ? item.deadline.toDate() : null;
        const formattedDate = date ? date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
        const overdue = !item.isCompleted && isOverdue(item.deadline);

        return (
            <View style={[styles.card, overdue && styles.cardOverdue]}>
                <View style={{ flex: 1 }}>
                    <View style={styles.headerRow}>
                        <Text style={[styles.taskTitle, item.isCompleted && styles.completedText]}>{item.title}</Text>
                        <View style={[styles.priorityBadge, { backgroundColor: theme.colors.priority[item.priority.toLowerCase() as keyof typeof theme.colors.priority] }]}>
                            <Text style={styles.priorityText}>{item.priority}</Text>
                        </View>
                    </View>

                    {item.description ? <Text style={styles.description} numberOfLines={2}>{item.description}</Text> : null}

                    {formattedDate ? (
                        <Text style={[styles.deadline, overdue && styles.deadlineOverdue]}>
                            {overdue ? '⚠️ Overdue: ' : '📅 '}{formattedDate}
                        </Text>
                    ) : null}
                </View>
                <View style={styles.actions}>
                    <TouchableOpacity onPress={() => handleToggleComplete(item.id, item.isCompleted)}>
                        <Text style={styles.actionText}>{item.isCompleted ? '✅' : '⬜'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteButton}>
                        <Text style={styles.deleteText}>🗑️</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>My Tasks</Text>
                <TouchableOpacity onPress={() => navigation.replace('Login')}>
                    <Text style={styles.logout}>Logout</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={tasks}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.list}
            />

            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('AddTask')}
            >
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    header: {
        padding: theme.spacing.m,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: theme.colors.surface,
        elevation: 4,
    },
    title: {
        ...theme.typography.h2,
        color: theme.colors.primary,
    },
    logout: {
        color: theme.colors.error,
    },
    list: {
        padding: theme.spacing.m,
    },
    card: {
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.m,
        borderRadius: 12,
        marginBottom: theme.spacing.s,
        elevation: 3,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    cardOverdue: {
        backgroundColor: '#FFEBEE', // Light Red
        borderColor: theme.colors.priority.high,
        borderWidth: 1,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: theme.spacing.xs,
    },
    taskTitle: {
        ...theme.typography.body,
        fontWeight: 'bold',
        fontSize: 18,
        marginRight: theme.spacing.s,
        flex: 1,
    },
    completedText: {
        textDecorationLine: 'line-through',
        color: theme.colors.textSecondary,
    },
    description: {
        ...theme.typography.caption,
        fontSize: 14,
        marginBottom: theme.spacing.xs,
        color: '#666',
    },
    deadline: {
        ...theme.typography.caption,
        color: '#666',
    },
    deadlineOverdue: {
        color: theme.colors.error,
        fontWeight: 'bold',
    },
    priorityBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
    },
    priorityText: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: theme.spacing.s,
    },
    actionText: {
        fontSize: 24,
        marginRight: theme.spacing.m,
    },
    deleteButton: {
        padding: theme.spacing.xs,
    },
    deleteText: {
        fontSize: 20,
    },
    fab: {
        position: 'absolute',
        bottom: theme.spacing.l,
        right: theme.spacing.l,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    fabText: {
        fontSize: 24,
        color: theme.colors.white,
    },
});
