import axios from 'axios';

// Use a dedicated backend port to avoid collisions with stale local servers.
const API_URL = 'http://127.0.0.1:8001/api';

export const client = axios.create({
    baseURL: API_URL,
});

export interface TrackEdits {
    bpm?: number | null;
    key?: string | null;
    genres?: string[];
    moods?: string[];
    styles?: string[];
    notes?: string;
}

export interface TrackAnalysis {
    bpm?: number;
    bpm_confidence?: number;
    key_key?: string;
    key_scale?: string;
    loudness?: number;
    energy?: number;
    danceability?: number;
    model_tags?: {
        danceability?: number;
        instruments?: Record<string, number>;
        moods?: Record<string, number>;
        ai_moods?: Record<string, number>;
    };
}

export interface Track {
    id: string;
    filename: string;
    status: 'queued' | 'analyzing' | 'complete' | 'failed' | 'error';
    duration: number;
    upload_date: string;
    final_bpm: number;
    final_key: string;
    suggested_genres: string[];
    suggested_moods: string[];

    analysis?: TrackAnalysis;
    edits?: TrackEdits;
}

export const api = {
    uploadFile: async (file: File, onProgress?: (percent: number) => void) => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await client.post<Track>('/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
            onUploadProgress: (progressEvent) => {
                if (progressEvent.total && onProgress) {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    onProgress(percentCompleted);
                }
            },
        });
        return response.data;
    },

    getTracks: async () => {
        const response = await client.get<{ tracks: Track[] }>('/tracks');
        return response.data.tracks;
    },

    getTrack: async (id: string) => {
        const response = await client.get<Track>(`/tracks/${id}`);
        return response.data;
    },

    updateEdits: async (id: string, edits: TrackEdits) => {
        const response = await client.put<Track>(`/tracks/${id}/edits`, edits);
        return response.data;
    },

    // Placeholder for export
    exportCsv: (trackIds: string[]) => {
        // Direct link usually better for download
        window.location.href = `${API_URL}/export/csv?track_ids=${trackIds.join(',')}`;
    }
};
