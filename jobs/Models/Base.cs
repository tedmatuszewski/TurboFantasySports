using System.Text.Json.Serialization;

namespace jobs.Models;

public class Base
{
    [JsonPropertyName("partition_key")]
    public string PartitionKey { get; set; } = "2";

    [JsonPropertyName("id")]
    public string RowKey { get; set; } = Guid.NewGuid().ToString();
}
