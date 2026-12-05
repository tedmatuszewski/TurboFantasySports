import { defineStore } from 'pinia';
import League from '../../models/League';
import config from '../../config';
import supabase from '../supabase';

const table = "Leagues";
const tableName = "leagues";

function fromRow(row) {
    return new League({
        rowKey: row.id,
        partitionKey: row.partition_key,
        Name: row.name,
        Description: row.description,
        DraftComplete: row.draft_complete
    });
}

export default defineStore(table, {
    state: () => ({
        data: [],
    }),
    getters: {
        getSingle: (state) => {
            return (rowKey) => state.data.find(league => league.rowKey === rowKey);
        },
        getAll: (state) => {
            return state.data;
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
            return this.data;
        },
        async getByLeagueId(partition, leagueId) {
            const { data, error } = await supabase
                .from(tableName)
                .select('*')
                .eq('partition_key', partition)
                .eq('id', leagueId)
                .maybeSingle();

            if (error || !data) {
                console.error(`${table} getByLeagueId failed:`, error);
                return null;
            }

            return fromRow(data);
        },
        async create(entity) {
            const { data, error } = await supabase
                .from(tableName)
                .insert({
                    partition_key: config.partitionKey,
                    name: entity.Name,
                    description: entity.Description,
                    draft_complete: entity.DraftComplete || false
                })
                .select()
                .single();

            if (error) {
                console.error(`${table} create failed:`, error);
                return null;
            }

            const league = fromRow(data);
            this.data.push(league);

            return league;
        },
        async update(league) {
            const { data, error } = await supabase
                .from(tableName)
                .update({
                    name: league.Name,
                    description: league.Description,
                    draft_complete: league.DraftComplete || false
                })
                .eq('id', league.rowKey)
                .eq('partition_key', league.partitionKey || config.partitionKey)
                .select()
                .single();

            if (error) {
                console.error(`${table} update failed:`, error);
                return null;
            }

            const updated = fromRow(data);
            const index = this.data.findIndex(x => x.rowKey === updated.rowKey);

            if (index !== -1) {
                this.data[index] = updated;
            }

            return updated;
        },
        async remove(key) {
            const { error } = await supabase
                .from(tableName)
                .delete()
                .eq('id', key)
                .eq('partition_key', config.partitionKey);

            if (error) {
                console.error(`${table} remove failed:`, error);
                return;
            }

            const index = this.data.findIndex(x => x.rowKey === key);
            if (index >= 0) {
                this.data.splice(index, 1);
            }
        }
    }
});
