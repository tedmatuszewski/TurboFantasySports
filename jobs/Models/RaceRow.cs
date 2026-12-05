using System.Text.Json.Serialization;

namespace jobs.Models;

public class RaceModel
{
    [JsonPropertyName("id")]
    public string RowKey { get; set; } = string.Empty;

    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [JsonPropertyName("date")]
    public DateTime Date { get; set; }

    [JsonPropertyName("lites")]
    public string Lites { get; set; } = string.Empty;

    [JsonPropertyName("racerx")]
    public string Racerx { get; set; } = string.Empty;
}
