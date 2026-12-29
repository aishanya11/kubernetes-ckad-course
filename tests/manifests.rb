# Parse the course's own examples and check relationships across each resource.
require 'json'
require 'yaml'

examples = JSON.parse(STDIN.read)
raise 'No examples' if examples.empty?
examples.each do |name, text|
  text.split(/^---[[:blank:]]*$/).reject { |doc| doc.strip.empty? }.each do |doc|
    obj = YAML.safe_load(doc)
    raise name unless obj['apiVersion'] && obj['kind'] && obj.dig('metadata', 'name')
    next unless %w[Deployment DaemonSet Pod CronJob Job].include?(obj['kind'])
    spec = obj.fetch('spec')
    spec = spec.dig('jobTemplate','spec') if obj['kind'] == 'CronJob'
    template = spec.fetch('template', obj)
    (spec.dig('selector','matchLabels') || {}).each do |key,value|
      raise "#{name} mismatched selector" unless template.dig('metadata','labels',key) == value
    end
    pod = template.fetch('spec')
    volumes = pod.fetch('volumes', []).map { |volume| volume['name'] }
    containers = pod.fetch('containers') + pod.fetch('initContainers', [])
    raise name if containers.empty?
    containers.each do |container|
      raise name unless container['name'] && container['image']
      container.fetch('volumeMounts', []).each do |mount|
        raise "#{name} missing volume" unless volumes.include?(mount['name'])
      end
    end
  end
end
puts "#{examples.length} YAML examples checked"
