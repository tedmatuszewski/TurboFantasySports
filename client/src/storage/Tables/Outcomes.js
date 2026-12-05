import { defineStore } from 'pinia';
import Outcome from '../../models/Outcome';
import config from '../../config';
import supabase from '../supabase';

const table = "Outcomes";
const tableName = "outcomes";

function fromRow(row) {
    return new Outcome({
        rowKey: row.id,
        partitionKey: row.partition_key,
        Rider: row.rider,
        Race: row.race,
        Points: row.points,
        Place: row.place
    });
}

export default defineStore(table, {
    state: () => ({
        data: [],
    }),
    getters: {
        count: (state) => {
            const uniqueKeys = new Set(state.data.map(o => o.Race));

            return uniqueKeys.size;
        },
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
            return this.data;
        },
        getByRider(rider) {
            return this.data
                .filter(o => o.Rider === rider);
        }
    }
});
