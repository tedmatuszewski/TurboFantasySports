import { defineStore } from 'pinia';
import Feed from '../../models/Feed';
import config from '../../config';
import supabase from '../supabase';

const table = "Feeds";
const tableName = "feeds";

function fromRow(row) {
    return new Feed({
        rowKey: row.id,
        partitionKey: row.partition_key,
        timestamp: row.created_at,
        Action: row.action,
        League: row.league,
        Member: row.member
    });
}

export default defineStore(table, {
    state: () => ({
        data: [],
    }),
    getters: {
        getByLeague: (state) => {
            return (league) => state.data.filter(x => x.League === league);
        },
        getSingle: (state) => {
            return (rowKey) => state.data.find(feed => feed.rowKey === rowKey);
        },
        getAll: (state) => {
            return () => state.data;
        }
    },
    actions: {
        async create(entity) {
            const { data, error } = await supabase
                .from(tableName)
                .insert({
                    partition_key: config.partitionKey,
                    action: entity.Action,
                    league: entity.League,
                    member: entity.Member
                })
                .select()
                .single();

            if (error) {
                console.error(`${table} create failed:`, error);
                return null;
            }

            const feed = fromRow(data);
            this.data.unshift(feed);

            return feed;
        },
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
            this.data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

            return this.data;
        }
    }
});
