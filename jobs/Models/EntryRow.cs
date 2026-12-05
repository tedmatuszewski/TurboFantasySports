using System.Text.Json.Serialization;

namespace jobs.Models;

public class EntryRow : Base
{
    public EntryRow() { }

    public EntryRow(string race, string rider, string clas)
    {
        this.Race = race;
        this.Rider = rider;
        this.Class = clas;
    }

    [JsonPropertyName("race")]
    public string Race { get; set; } = string.Empty;

    [JsonPropertyName("rider")]
    public string Rider { get; set; } = string.Empty;

    [JsonPropertyName("class")]
    public string Class { get; set; } = string.Empty;

    public Dictionary<string, object> ToSupabaseRow()
    {
        return new Dictionary<string, object>
        {
            { "partition_key", this.PartitionKey },
            { "race", this.Race },
            { "rider", this.Rider },
            { "class", this.Class }
        };
    }
}
