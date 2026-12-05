using System.Text.Json.Serialization;

namespace jobs.Models;

public class ResultRow : Base
{
    [JsonPropertyName("league")]
    public string League { get; set; } = string.Empty;

    [JsonPropertyName("member")]
    public string Member { get; set; } = string.Empty;

    [JsonPropertyName("race")]
    public string Race { get; set; } = string.Empty;

    [JsonPropertyName("place")]
    public int Place { get; set; }

    [JsonPropertyName("points")]
    public int Points { get; set; }

    [JsonPropertyName("rider")]
    public string Rider { get; set; } = string.Empty;

    public Dictionary<string, object> ToSupabaseRow()
    {
        return new Dictionary<string, object>
        {
            { "partition_key", this.PartitionKey },
            { "league", this.League },
            { "member", this.Member },
            { "race", this.Race },
            { "rider", this.Rider },
            { "place", this.Place },
            { "points", this.Points }
        };
    }
}
