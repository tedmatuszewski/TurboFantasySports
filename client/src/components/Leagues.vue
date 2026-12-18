<template>
  <div v-if="isAuthenticated">
    <h2 class="text-center">Current leagues</h2>

    <div v-if="leaguePairs.length == 0">
      <p class="text-center text-muted">There aren't any! Create one to be the first!</p>
    </div>

    <div v-for="(pair, index) in leaguePairs" :key="index" class="row">
      <div v-for="league in pair" :key="league.Id" class="col-md-6">
        <div class="card mb-4">
          <div class="row g-0">
            <div class="col-8">
              <div class="card-body">
                <h5 class="card-title text-truncate">{{ league.Name }}</h5>
                <p class="card-text">{{ league.Description }}</p>
              </div>
            </div>
            <div class="col-4">
              <div class="card-body d-flex justify-content-end align-items-center h-100">
                <router-link v-if="isAdmin(league)" :to="{ name: 'ManageLeague', params: { id: league.rowKey } }" class="btn btn-primary mr-3">Manage</router-link>
                <router-link v-if="isMember(league)" :to="{ name: 'league', params: { id: league.rowKey } }" class="btn btn-primary">View</router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div v-else>
    <h2 class="text-center text-muted">Please click login in the navbar to view available leagues</h2>
  </div>
</template>

<script setup>
  import { computed } from "vue";
  import { useStorage } from "../storage/StorageContext";
  import { useAuth } from "../auth/useAuth";

  const { isAuthenticated, user } = useAuth();
  const storage = useStorage();

  const leagues = computed(() => (isAuthenticated.value ? storage.Leagues.data : []));
  const members = computed(() => (isAuthenticated.value ? storage.Members.data : []));

  const leaguePairs = computed(() => {
    if (!leagues.value) return [];
    const pairs = [];
    for (let i = 0; i < leagues.value.length; i += 2) {
      pairs.push(leagues.value.slice(i, i + 2));
    }
    return pairs;
  });

  function isMember(league) {
    const userEmail = user.value?.email?.trim().toLowerCase();
    var member = members.value.find(m => m.League === league.rowKey && m.Email?.trim().toLowerCase() === userEmail);

    return member !== undefined;
  }

  function isAdmin(league) {
    const userEmail = user.value?.email?.trim().toLowerCase();
    var member = members.value.find(m => m.League === league.rowKey && m.Email?.trim().toLowerCase() === userEmail && m.IsAdmin);

    return member !== undefined;
  }
</script>
