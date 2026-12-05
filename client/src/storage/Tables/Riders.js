import { defineStore } from 'pinia';
import Rider from '../../models/Rider';
import config from '../../config';
import supabase from '../supabase';

const table = "Riders";
const tableName = "riders";

function fromRow(row) {
    return new Rider({
        rowKey: row.id,
        partitionKey: row.partition_key,
        timestamp: row.created_at,
        Name: row.name,
        Number: row.number,
        Class: row.class,
        Injury: row.injury,
        ImageUrl: row.image_url,
        Entries: row.entries,
        TotalPoints: row.total_points,
        TotalPlaces: row.total_places,
        Wins: row.wins,
        Podiums: row.podiums,
        TopFives: row.top_fives,
        TopTens: row.top_tens,
        AveragePoints: row.average_points,
        AveragePlace: row.average_place,
        TotalOutcomes: row.total_outcomes
    });
}

export default defineStore(table, {
    state: () => ({
        data: [],
    }),
    getters: {
        getSingle: (state) => {
            return (rowKey) => state.data.find(rider => rider.rowKey === rowKey);
        },
        getAll: (state) => {
            return () => state.data;
        }
    },
    actions: {
        async fillData() {
            const { data, error } = await supabase
                .from(tableName)
                .select('*')
                .eq('partition_key', config.partitionKey);

            if (error) {
                console.error(`${table} fillData failed:`, error);
                return this.data;
            }

            this.data = data.map(fromRow);
            this.data.sort((a, b) => a.Name.localeCompare(b.Name));

            return this.data;
        }
    }
});
