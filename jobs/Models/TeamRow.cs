using System.Text.Json.Serialization;

namespace jobs.Models;

public class TeamRow : Base
{
    [JsonPropertyName("league")]
    public string League { get; set; } = string.Empty;

    [JsonPropertyName("member")]
    public string Member { get; set; } = string.Empty;

    [JsonPropertyName("rider")]
    public string Rider { get; set; } = string.Empty;

    [JsonPropertyName("is_bench")]
    public bool IsBench { get; set; }
}
