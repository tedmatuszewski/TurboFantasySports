using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using jobs.Models;

public class StorageContext
{
    // The jobs read/write shared, intentionally public data (no per-user auth),
    // so they authenticate with the anon key; RLS allows anon CRUD.
    private readonly string partition = "2";
    private readonly string supabaseUrl;
    private readonly string supabaseAnonKey;
    private readonly HttpClient http;
    private readonly JsonSerializerOptions jsonOptions = new JsonSerializerOptions
    {
        PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower
    };
    private readonly ILogger _logger;

    public StorageContext(ILogger logger)
    {
        _logger = logger;
        supabaseUrl = Environment.GetEnvironmentVariable("SUPABASE_URL")
            ?? throw new InvalidOperationException("SUPABASE_URL is not set");
        supabaseAnonKey = Environment.GetEnvironmentVariable("SUPABASE_ANON_KEY")
            ?? throw new InvalidOperationException("SUPABASE_ANON_KEY is not set");

        http = new HttpClient();
        http.BaseAddress = new Uri($"{supabaseUrl}/rest/v1/");
        http.DefaultRequestHeaders.Add("apikey", supabaseAnonKey);
        http.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", supabaseAnonKey);
        http.DefaultRequestHeaders.Add("Prefer", "return=representation");
    }

    private async Task<List<T>> Query<T>(string table, string? filter, string? order)
    {
        var url = $"?select=*" + (filter != null ? $"&{filter}" : "") + (order != null ? $"&order={order}" : "");
        var response = await http.GetAsync(url);
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<List<T>>(jsonOptions) ?? new List<T>();
    }

    private async Task Insert(string table, object row)
    {
        var response = await http.PostAsync(table, JsonContent.Create(row, options: jsonOptions));
        response.EnsureSuccessStatusCode();
    }

    private async Task Update(string table, object row, string filter)
    {
        var request = new HttpRequestMessage(HttpMethod.MethodPatch, $"?{filter}")
        {
            Content = JsonContent.Create(row, options: jsonOptions)
        };
        var response = await http.SendAsync(request);
        response.EnsureSuccessStatusCode();
    }

    public async Task<RaceModel?> GetNextRace()
    {
        var races = await Query<RaceModel>("races", $"partition_key=eq.{partition}&date=gt.{DateTime.UtcNow:yyyy-MM-ddTHH:mm:sszzz}", "date.asc");
        return races.FirstOrDefault();
    }

    public async Task<RaceModel?> GetLastRace()
    {
        var races = await Query<RaceModel>("races", $"partition_key=eq.{partition}&date=lt.{DateTime.UtcNow:yyyy-MM-ddTHH:mm:sszzz}", "date.desc");
        return races.FirstOrDefault();
    }

    public async Task<RaceModel?> GetRace(string key)
    {
        var races = await Query<RaceModel>("races", $"partition_key=eq.{partition}&racerx=eq.{key}");
        return races.FirstOrDefault();
    }

    public async Task<List<OutcomeModel>> GetOutcomes()
    {
        return await Query<OutcomeModel>("outcomes", $"partition_key=eq.{partition}", null);
    }

    public async Task CreateOutcome(OutcomeModel row)
    {
        await Insert("outcomes", row.ToSupabaseRow());
    }

    public async Task<List<RiderRow>> GetRiders()
    {
        return await Query<RiderRow>("riders", null, null);
    }

    public async Task CreateRider(RiderRow row)
    {
        await Insert("riders", row.ToSupabaseRow());
    }

    public async Task UpdateRider(RiderRow row)
    {
        await Update("riders", row.ToSupabaseRow(), $"rider=eq.{row.Rider}");
    }

    public async Task<List<EntryRow>> GetEntries()
    {
        return await Query<EntryRow>("entries", $"partition_key=eq.{partition}", null);
    }

    public async Task<List<TeamRow>> GetTeams()
    {
        return await Query<TeamRow>("teams", $"partition_key=eq.{partition}", null);
    }

    public async Task CreateEntry(EntryRow row)
    {
        await Insert("entries", row.ToSupabaseRow());
    }

    public async Task CreateResult(ResultRow row)
    {
        await Insert("results", row.ToSupabaseRow());
    }
}
