using System.Text.Json.Serialization;

namespace jobs.Models;

public class RiderRow : Base
{
    // Riders are identified by their RacerX slug (the `rider` column), not the uuid id.
    [JsonPropertyName("rider")]
    public string? Rider { get; set; }

    [JsonPropertyName("number")]
    public int? Number { get; set; }

    [JsonPropertyName("image_url")]
    public string? ImageUrl { get; set; }

    [JsonPropertyName("injury")]
    public string? Injury { get; set; }

    [JsonPropertyName("name")]
    public string? Name { get; set; }

    [JsonPropertyName("class")]
    public string? Class { get; set; }

    [JsonPropertyName("entries")]
    public int Entries { get; set; } = 1;

    [JsonPropertyName("average_place")]
    public double? AveragePlace { get; set; }

    [JsonPropertyName("average_points")]
    public double? AveragePoints { get; set; }

    [JsonPropertyName("podiums")]
    public int? Podiums { get; set; }

    [JsonPropertyName("top_fives")]
    public int? TopFives { get; set; }

    [JsonPropertyName("top_tens")]
    public int? TopTens { get; set; }

    [JsonPropertyName("total_outcomes")]
    public int TotalOutcomes { get; set; }

    [JsonPropertyName("total_places")]
    public int TotalPlaces { get; set; }

    [JsonPropertyName("total_points")]
    public int TotalPoints { get; set; }

    [JsonPropertyName("wins")]
    public int? Wins { get; set; }

    public Dictionary<string, object?> ToSupabaseRow()
    {
        return new Dictionary<string, object?>
        {
            { "partition_key", this.PartitionKey },
            { "rider", this.Rider },
            { "number", this.Number },
            { "image_url", this.ImageUrl },
            { "injury", this.Injury },
            { "name", this.Name },
            { "class", this.Class },
            { "entries", this.Entries },
            { "average_place", this.AveragePlace },
            { "average_points", this.AveragePoints },
            { "podiums", this.Podiums },
            { "top_fives", this.TopFives },
            { "top_tens", this.TopTens },
            { "total_outcomes", this.TotalOutcomes },
            { "total_places", this.TotalPlaces },
            { "total_points", this.TotalPoints },
            { "wins", this.Wins }
        };
    }
}
