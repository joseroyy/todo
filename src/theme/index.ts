export const theme = {
    colors: {
        primary: '#6200EE', // Purple 500
        primaryVariant: '#3700B3', // Purple 700
        secondary: '#03DAC6', // Teal 200
        background: '#F5F5F5',
        surface: '#FFFFFF',
        error: '#B00020',
        text: '#000000',
        textSecondary: '#757575',
        border: '#E0E0E0',

        priority: {
            high: '#E53935',    // Red
            medium: '#FB8C00',  // Orange
            low: '#43A047',     // Green
        },

        white: '#FFFFFF',
        black: '#000000',
    },
    spacing: {
        xs: 4,
        s: 8,
        m: 16,
        l: 24,
        xl: 32,
    },
    typography: {
        h1: { fontSize: 32, fontWeight: 'bold' },
        h2: { fontSize: 24, fontWeight: 'bold' },
        body: { fontSize: 16 },
        caption: { fontSize: 12, color: '#757575' },
        button: { fontSize: 16, fontWeight: 'bold', textTransform: 'uppercase' },
    },
} as const;
