require "tsort"

class TSortGraph
  include TSort

  def initialize(nodes, edges)
    @nodes = nodes
    @outgoing = edges.group_by { |edge| edge.fetch("from") }
  end

  def tsort_each_node(&block)
    @nodes.each(&block)
  end

  def tsort_each_child(node)
    @outgoing.fetch(node, []).each { |edge| yield edge.fetch("to") }
  end
end
