<template>
  <div class="alert alert-danger alert-dismissible" v-if="msg">
    {{msg}}
    <button type="button" class="close" data-dismiss="alert" aria-label="Close">
      <span aria-hidden="true">&times;</span>
    </button>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useAuth } from "../auth/useAuth";

const { error } = useAuth();
const msg = computed(() => error.value);
</script>

