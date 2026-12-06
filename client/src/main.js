import { createApp, watch } from "vue";
import router from "./router";
import { installAuth } from "./auth/useAuth";
import config from "./config.json";
import 'vue3-easy-data-table/dist/style.css';
import { createPinia } from 'pinia';
import { AppInsightsPlugin } from "vue3-application-insights";
import App from './App.vue';

const pinia = createPinia();
const app = createApp(App).use(pinia);

async function bootstrap() {
  const auth = await installAuth(app, config);
  const aiOptions = {
    connectionString: config.appInsights.instrumentationKey,
    router: router,
    trackAppErrors: true,
    trackInitialPageView: true,
    onLoaded: async function (sdk) {
      watch(() => auth.user.value, (newValue) => {
          if (newValue) {
            sdk.context.user.authenticatedId = newValue.email;
          }
        },
        { immediate: true });
    }
  };

  app
    .use(router)
    .use(AppInsightsPlugin, aiOptions)
    .mount("#app");
}

bootstrap().catch(error => {
  console.error("Failed to initialize the application.", error);
});